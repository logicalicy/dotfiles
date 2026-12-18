// Checks installation into a new project and its installed review tools.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { git, repo, scratch, model } from './helpers.mjs';

const dotfiles = new URL('../', import.meta.url);
const readme = readFileSync(new URL('README.md', dotfiles), 'utf8');
const setup = [...readme.matchAll(/\x60\x60\x60sh\n([\s\S]*?)\n\x60\x60\x60/g)][0][1];

describe('README setup', () => {
  [
    ['fresh project', undefined],
    ['existing rules', '# Keep this rule\n'],
  ].forEach(([name, existing]) => {
    it(`installs into ${name}`, t => {
      const project = scratch(t);
      if (existing) writeFileSync(join(project, 'AGENTS.md'), existing);
      execFileSync('/bin/sh', ['-c', setup.replace('project=/path/to/your/project', 'project="$1"'), 'setup', project], {
        cwd: dotfiles,
      });
      assert.ok(existsSync(join(project, '.agents/skills/declarative-code/SKILL.md')));
      assert.equal(
        readFileSync(join(project, '.agents/skills/ai-eval/agents/openai.yaml'), 'utf8'),
        'policy:\n  allow_implicit_invocation: false\n',
      );
      assert.ok(existsSync(join(project, '.agents/skills/ai-eval/assets/rag.ts')));
      assert.ok(existsSync(join(project, '.agents/review-tools/adapters/cursor.mjs')));
      if (existing) assert.equal(readFileSync(join(project, 'AGENTS.md'), 'utf8'), existing);
      else assert.ok(existsSync(join(project, 'AGENTS.md')));

      writeFileSync(join(project, 'plan.md'), 'Treat timestamps as unique.');
      const preview = execFileSync(process.execPath, [
        '.agents/review-tools/review.mjs', 'prepare', 'plan', '--file', 'plan.md', '--model', model, '--bundle', 'plan.json',
      ], { cwd: project, encoding: 'utf8' });
      assert.match(preview, /plausible but wrong result/);
    });
  });

  it('resolves all installed skill and project-rule links from a fresh project', t => {
    const project = scratch(t);
    execFileSync('/bin/sh', ['-c', setup.replace('project=/path/to/your/project', 'project="$1"'), 'setup', project], {
      cwd: dotfiles,
    });
    const skills = join(project, '.agents/skills');
    const documents = [
      join(project, 'AGENTS.md'),
      ...readdirSync(skills, { recursive: true }).filter(path => path.endsWith('.md')).map(path => join(skills, path)),
    ];
    for (const document of documents) {
      const content = readFileSync(document, 'utf8');
      for (const [, target] of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
        if (/^https?:\/\//.test(target)) continue;
        assert.ok(existsSync(resolve(dirname(document), target.split('#')[0])), `${document}: ${target}`);
      }
    }
    const guide = join(skills, 'review-code-cross-model/references/review-execution.md');
    for (const name of ['review-code-cross-model', 'review-plan-cross-model', 'review-pr-cross-model']) {
      const skill = join(skills, name, 'SKILL.md');
      const links = [...readFileSync(skill, 'utf8').matchAll(/\[[^\]]+\]\(([^)]+)\)/g)];
      assert.ok(links.some(([, target]) => resolve(dirname(skill), target) === guide), name);
    }
    const instructions = readFileSync(guide, 'utf8');
    const [, entry] = instructions.match(/^review_cli=(.+)$/m);
    assert.ok(existsSync(join(project, entry)));
    assert.match(instructions, /cursor-agent models/);
  });

  it('documents runtime and scope requirements and checks both supported layouts', t => {
    const project = scratch(t);
    execFileSync('/bin/sh', ['-c', setup.replace('project=/path/to/your/project', 'project="$1"'), 'setup', project], {
      cwd: dotfiles,
    });
    const guide = readFileSync(join(project, '.agents/skills/review-code-cross-model/references/review-execution.md'), 'utf8');
    assert.match(guide, /Node\.js 20\.11 or newer/);
    assert.match(guide, /path-filtered diffs are partial automatically/i);
    assert.match(guide, /select an exact Grok model ID/i);
    const [, prerequisites] = guide.match(/\x60\x60\x60sh\n([\s\S]*?)\n\x60\x60\x60/);
    for (const cwd of [project, dotfiles]) {
      const output = execFileSync('/bin/sh', ['-c', prerequisites], { cwd, encoding: 'utf8' });
      assert.match(output, /review.mjs prepare/);
    }
  });

  it('runs the installed review through the registered Cursor adapter with the exact inspected bytes', t => {
    const project = repo(t);
    const fixture = scratch(t);
    execFileSync('/bin/sh', ['-c', setup.replace('project=/path/to/your/project', 'project="$1"'), 'setup', project], {
      cwd: dotfiles,
    });
    writeFileSync(join(fixture, 'cursor-agent'), [
      '#!/bin/sh',
      'for value do payload="$value"; done',
      'printf "%s" "$payload" > "$REVIEW_FIXTURE_OUTPUT"',
      "printf '%s' '" + JSON.stringify({ result: 'fixture finding' }) + "'",
    ].join('\n') + '\n', { mode: 0o700 });
    writeFileSync(join(project, 'plan.md'), 'Use IDs for deduplication.');
    const base = git(project, 'rev-parse', 'HEAD');
    git(project, 'remote', 'add', 'origin', 'https://github.com/example/project.git');
    writeFileSync(join(project, 'staged.txt'), 'pinned change\n');
    git(project, 'commit', '-am', 'Pinned change');
    const head = git(project, 'rev-parse', 'HEAD');
    writeFileSync(join(project, 'unstaged.txt'), 'local change\n');
    writeFileSync(join(project, 'change.diff'), git(project, 'diff', '--', 'unstaged.txt') + '\n');
    writeFileSync(join(fixture, 'pull.json'), JSON.stringify({ base: { repo: { full_name: 'example/project' }, sha: base }, head: { sha: head } }));
    writeFileSync(join(fixture, 'gh'), [
      '#!/bin/sh',
      'case "$4" in',
      '  user) printf "%s\\n" fixture-user ;;',
      '  *) /bin/cat "$REVIEW_GH_FIXTURE" ;;',
      'esac',
    ].join('\n') + '\n', { mode: 0o700 });
    const guide = readFileSync(join(project, '.agents/skills/review-code-cross-model/references/review-execution.md'), 'utf8');
    const [, entry] = guide.match(/^review_cli=(.+)$/m);
    const [, provider] = guide.match(/^provider=(.+)$/m);
    const [, run] = guide.match(/^(node "\$review_cli" run .+)$/m);
    const [, manual] = guide.match(/^(node "\$review_cli" manual .+)$/m);
    const env = {
      ...process.env, PATH: `${fixture}:${process.env.PATH}`, REVIEW_FIXTURE_OUTPUT: join(fixture, 'received.txt'),
      review_cli: entry, provider, model, REVIEW_GH_FIXTURE: join(fixture, 'pull.json'),
    };
    const execute = (command, extra = {}) => execFileSync('/bin/sh', ['-c', command], {
      cwd: project, encoding: 'utf8', env: { ...env, ...extra },
    });
    const cases = [
      ['Plan', 'plan', 'Use IDs'],
      ['Local diff', 'local', 'local change'],
      ['Supplied patch', 'patch', 'local change'],
      ['Explicit files', 'files', 'Use IDs'],
      ['GitHub PR', 'pr', 'pinned change'],
    ];
    for (const [label, mode, expected] of cases) {
      const row = guide.split('\n').find(line => line.startsWith('| ' + label + ' |'));
      const [, command] = row.match(/\x60([^\x60]+)\x60/);
      const prepared = command.replace('src/example.js', 'plan.md').replace('test/example.js', 'unstaged.txt')
        .replace('OWNER/REPO/pull/NUMBER', 'example/project/pull/4').replace('EXPECTED_LOGIN', 'fixture-user');
      const bundleDir = scratch(t);
      execute(prepared, { review_dir: bundleDir });
      const bundle = JSON.parse(readFileSync(join(bundleDir, 'review.json'), 'utf8'));
      const payload = JSON.parse(bundle.payload);
      assert.equal(payload.provider, 'cursor');
      assert.equal(payload.kind, mode);
      assert.ok(bundle.payload.includes(expected));
      const args = { review_dir: bundleDir, review_sha256: bundle.sha256 };
      assert.equal(execute(manual, args), bundle.payload);
      const receipt = JSON.parse(execute(run, args));
      assert.equal(receipt.findings, 'fixture finding');
      assert.equal(readFileSync(join(fixture, 'received.txt'), 'utf8'), bundle.payload);
    }
  });
});
