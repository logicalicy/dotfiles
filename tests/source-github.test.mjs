// Checks pinned GitHub review snapshots and account verification.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { capture } from '../scripts/review-input.mjs';
import { git, repo, scratch } from './helpers.mjs';

describe('pinned GitHub review', () => {
  it('PR capture uses one account check and the recorded head even after a branch moves', t => {
    const root = repo(t);
    const base = git(root, 'rev-parse', 'HEAD');
    git(root, 'remote', 'add', 'origin', 'git@github.com:example/project.git');
    writeFileSync(join(root, 'staged.txt'), 'pinned change\n');
    git(root, 'commit', '-am', 'Pinned change');
    const head = git(root, 'rev-parse', 'HEAD');
    writeFileSync(join(root, 'staged.txt'), 'later change\n');
    git(root, 'commit', '-am', 'Later change');
    const fixture = scratch(t);
    writeFileSync(join(fixture, 'gh'), [
      '#!/bin/sh',
      'printf "%s\\n" "$*" >> "$REVIEW_GH_LOG"',
      'case "$4" in',
      '  user) printf "%s\\n" fixture-user ;;',
      '  *) /bin/cat "$REVIEW_GH_FIXTURE" ;;',
      'esac',
      '',
    ].join('\n'), { mode: 0o700 });

    const ghLog = join(fixture, 'commands');
    const ghData = join(fixture, 'pull.json');
    const env = { PATH: process.env.PATH, REVIEW_GH_LOG: process.env.REVIEW_GH_LOG, REVIEW_GH_FIXTURE: process.env.REVIEW_GH_FIXTURE };
    process.env.PATH = `${fixture}:${env.PATH}`;
    process.env.REVIEW_GH_LOG = ghLog;
    process.env.REVIEW_GH_FIXTURE = ghData;
    t.after(() => {
      for (const [key, value] of Object.entries(env)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    });

    const source = { pr: 'https://github.com/example/project/pull/4', account: 'fixture-user' };
    const snapshot = { base: { repo: { full_name: 'example/project' }, sha: base }, head: { sha: head } };
    writeFileSync(ghData, JSON.stringify(snapshot));
    const captured = capture('pr', source, root);
    assert.equal(captured.revision.head, head);
    assert.equal(captured.revision.mergeBase, base);
    assert.match(captured.files[0].text, /pinned change/);
    assert.doesNotMatch(captured.files[0].text, /later change/);
    assert.deepEqual(readFileSync(ghLog, 'utf8').trim().split('\n'), [
      'api --hostname github.com user --jq .login',
      'api --hostname github.com repos/example/project/pulls/4',
    ]);
    [
      ['wrong login', { ...source, account: 'other' }, snapshot, /authenticated GitHub login/],
      ['wrong origin', { ...source, pr: 'https://github.com/example/other/pull/4' }, snapshot, /must match origin/],
      ['mismatched API repository', source, { ...snapshot, base: { ...snapshot.base, repo: { full_name: 'other/project' } } }, /different PR repository/],
      ['symbolic head', source, { ...snapshot, head: { sha: 'refs/heads/main' } }, /full commit ID/],
    ].forEach(([name, input, response, expected]) => {
      writeFileSync(ghData, JSON.stringify(response));
      assert.throws(() => capture('pr', input, root), expected, name);
    });
    const gitPath = execFileSync('/bin/sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
    const fetchLog = join(fixture, 'fetch');
    writeFileSync(join(fixture, 'git'), [
      '#!/bin/sh',
      'for arg do if [ "$arg" = fetch ]; then printf "%s\\n" "$*" >> "$REVIEW_FETCH_LOG"; exit 1; fi; done',
      'exec "$REVIEW_REAL_GIT" "$@"',
    ].join('\n'), { mode: 0o700 });
    process.env.REVIEW_REAL_GIT = gitPath;
    process.env.REVIEW_FETCH_LOG = fetchLog;
    t.after(() => {
      delete process.env.REVIEW_REAL_GIT;
      delete process.env.REVIEW_FETCH_LOG;
    });
    const absent = 'a'.repeat(40);
    writeFileSync(ghData, JSON.stringify({ ...snapshot, head: { sha: absent } }));
    assert.throws(() => capture('pr', source, root), /Could not obtain pinned commit/);
    assert.ok(readFileSync(fetchLog, 'utf8').trim().endsWith(`origin ${absent}`));
  });
});
