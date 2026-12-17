// Checks local Git and patch capture across staged and unstaged changes.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { capture } from '../scripts/review-input.mjs';
import { cli, git, model, repo } from './helpers.mjs';

describe('local changes', () => {
  it('a clean diff returns without making a bundle', t => {
    const root = repo(t);
    const result = cli(root, 'prepare', 'local', '--model', model, '--bundle', 'review.json');
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /No patch changes/);
    assert.equal(existsSync(join(root, 'review.json')), false);
  });

  it('local scope includes staged, unstaged and deletions, without picking up untracked files', t => {
    const root = repo(t);
    writeFileSync(join(root, 'staged.txt'), 'updated staged\n');
    git(root, 'add', 'staged.txt');
    writeFileSync(join(root, 'unstaged.txt'), 'updated unstaged\n');
    writeFileSync(join(root, 'untracked.txt'), 'untracked control\n');
    const result = capture('local', {}, root).files[0].text;
    assert.match(result, /\+updated staged/);
    assert.match(result, /\+updated unstaged/);
    assert.doesNotMatch(result, /untracked control|untracked.txt/);
    rmSync(join(root, 'unstaged.txt'));
    assert.match(capture('local', {}, root).files[0].text, /deleted file mode/);
    const limited = capture('local', { path: ['staged.txt'] }, root);
    assert.equal(limited.partial, true);
    assert.doesNotMatch(limited.files[0].text, /unstaged.txt/);
  });

  it('Git capture does not execute configured filters or text converters', t => {
    const root = repo(t);
    writeFileSync(join(root, '.gitattributes'), '*.txt filter=check diff=check\n');
    git(root, 'config', 'filter.check.clean', 'touch unexpected-filter; cat');
    git(root, 'config', 'diff.check.textconv', 'touch unexpected-textconv; cat');
    writeFileSync(join(root, 'staged.txt'), 'plain working text\n');
    const diff = capture('local', {}, root).files[0].text;
    assert.match(diff, /plain working text/);
    assert.equal(existsSync(join(root, 'unexpected-filter')), false);
    assert.equal(existsSync(join(root, 'unexpected-textconv')), false);
  });

  [
    ['binary content', root => writeFileSync(join(root, 'staged.txt'), Buffer.from([0, 1])), /Binary patches/],
    ['symlink change', root => {
      rmSync(join(root, 'staged.txt'));
      symlinkSync('unstaged.txt', join(root, 'staged.txt'));
    }, /Symlink and submodule/],
  ].forEach(([name, change, error]) => {
    it(`rejects ${name}`, t => {
      const root = repo(t);
      change(root);
      assert.throws(() => capture('local', {}, root), error);
    });
  });
});
