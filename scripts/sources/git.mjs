// Captures scoped Git changes and validates unified patches.
import { realpathSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { command } from '../command.mjs';
import { decoder, text, within } from './files.mjs';

export function git(cwd, args) {
  const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_'))),
    GIT_TERMINAL_PROMPT: '0',
  };
  return command('git', [
    '--literal-pathspecs', '-c', 'core.fsmonitor=false', '-c', 'protocol.ext.allow=never',
    '-c', 'protocol.file.allow=never', ...args,
  ], { cwd, env });
}

export function gitRoot(cwd) {
  return realpathSync(text(git(cwd, ['rev-parse', '--show-toplevel'])).trim());
}

export function diffPaths(root, paths) {
  return paths.map(name => {
    const path = resolve(root, name);
    if (!within(root, path)) throw new Error('Review paths must be inside the repository.');
    return relative(root, path) || '.';
  });
}

export function patchText(contents) {
  if (/^(?:GIT binary patch|Binary files .* differ)$/m.test(contents)) {
    throw new Error('Binary patches are unsupported. Select text paths.');
  }
  if (/^(?:(?:new file|deleted file|old|new) mode (?:120000|160000)|index [0-9a-f]+\.\.[0-9a-f]+ (?:120000|160000))$/m.test(contents)) {
    throw new Error('Symlink and submodule patches are unsupported. Select text paths.');
  }
  if (contents === '') return '';
  if (!/^(?:diff --git |--- )/m.test(contents) || !/^(?:diff --git |\+\+\+ )/m.test(contents)) {
    throw new Error('Supply a Git diff or unified patch.');
  }
  return contents;
}

export function patch(root, revisions, paths) {
  // Force catalogue-independent output and keep a literal pathspec.
  const config = decoder.decode(git(root, ['config', '--null', '--name-only', '--list']));
  const filterKeys = new Set(config.split('\0')
    .filter(key => /^filter\..+\.(?:process|clean|smudge|required)$/.test(key))
    .map(key => key.replace(/\.[^.]+$/, '')));
  const disableFilters = [...filterKeys].flatMap(key => [
    '-c', `${key}.process=`, '-c', `${key}.clean=`, '-c', `${key}.smudge=`, '-c', `${key}.required=false`,
  ]);
  return patchText(text(git(root, [
    ...disableFilters, 'diff', '--no-ext-diff', '--no-textconv', '--no-color', '--binary',
    ...revisions, '--', ...paths,
  ])));
}

export function localSnapshot(cwd, values) {
  const root = gitRoot(cwd);
  const head = text(git(root, ['rev-parse', '--verify', 'HEAD^{commit}'])).trim();
  const paths = diffPaths(root, values.path ?? []);
  return {
    revision: { head },
    files: [{ label: 'Working tree patch', text: patch(root, [head], paths) }],
  };
}
