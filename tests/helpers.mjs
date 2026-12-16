// Provides isolated Git fixtures and command-line test helpers.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('../scripts/review.mjs', import.meta.url));
export const model = 'grok-4.5';

export function scratch(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'review-test-')));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  return root;
}

export function git(root, ...args) {
  return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

export function repo(t) {
  const root = scratch(t);
  git(root, 'init', '--initial-branch=main');
  git(root, 'config', 'user.name', 'Example Reviewer');
  git(root, 'config', 'user.email', 'reviewer@example.invalid');
  git(root, 'config', 'commit.gpgsign', 'false');
  writeFileSync(join(root, 'staged.txt'), 'old staged\n');
  writeFileSync(join(root, 'unstaged.txt'), 'old unstaged\n');
  git(root, 'add', 'staged.txt', 'unstaged.txt');
  git(root, 'commit', '-m', 'Initial text');
  return root;
}

export function cli(root, ...args) {
  return spawnSync(process.execPath, [entry, ...args], { cwd: root, encoding: 'utf8' });
}
