// Checks installation into a new project and its installed review tools.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { scratch, model } from './helpers.mjs';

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

  it('runs the installed review through the registered Cursor adapter with the exact approved bytes', t => {
    const project = scratch(t);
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
    const invoke = (...args) => execFileSync(process.execPath, ['.agents/review-tools/review.mjs', ...args], {
      cwd: project,
      encoding: 'utf8',
      env: { ...process.env, PATH: `${fixture}:${process.env.PATH}`, REVIEW_FIXTURE_OUTPUT: join(fixture, 'received.txt') },
    });
    invoke('prepare', 'plan', '--file', 'plan.md', '--model', model, '--provider', 'cursor', '--bundle', 'plan.json');
    const bundle = JSON.parse(readFileSync(join(project, 'plan.json'), 'utf8'));
    assert.equal(JSON.parse(bundle.payload).provider, 'cursor');
    const receipt = JSON.parse(invoke('run', '--bundle', 'plan.json', '--approve', bundle.sha256));
    assert.equal(receipt.findings, 'fixture finding');
    assert.equal(readFileSync(join(fixture, 'received.txt'), 'utf8'), bundle.payload);
  });
});
