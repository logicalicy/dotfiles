// Reads explicitly selected text files within the project boundary.
import { closeSync, constants, fstatSync, lstatSync, openSync, readSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { TextDecoder } from 'node:util';
import { MAX_REVIEW_PAYLOAD_BYTES } from '../review-bundle-limits.mjs';

export const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export function within(root, path) {
  const name = relative(root, path);
  return name !== '..' && !name.startsWith(`..${sep}`) && !isAbsolute(name);
}

export function text(bytes) {
  if (bytes.includes(0)) throw new Error('Binary input is unsupported.');
  try {
    return decoder.decode(bytes);
  } catch {
    throw new Error('Review input must be UTF-8 text.');
  }
}

function sameFile(first, second) {
  return first.dev === second.dev && first.ino === second.ino &&
    first.size === second.size && first.mtimeNs === second.mtimeNs && first.ctimeNs === second.ctimeNs;
}

export function fileSource(root, name) {
  const path = resolve(root, name);
  if (!within(root, path) || realpathSync(path) !== path) {
    throw new Error('Select a file inside the project using a path without symlinks.');
  }
  const before = lstatSync(path, { bigint: true });
  if (!before.isFile() || before.size > BigInt(MAX_REVIEW_PAYLOAD_BYTES)) {
    throw new Error('Review files must be regular files within the size limit.');
  }
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    if (!sameFile(before, fstatSync(fd, { bigint: true }))) {
      throw new Error('File changed during capture. Preview it again.');
    }
    const bytes = Buffer.alloc(Number(before.size) + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const count = readSync(fd, bytes, offset, bytes.length - offset, offset);
      if (count === 0) break;
      offset += count;
    }
    if (offset !== Number(before.size) || realpathSync(path) !== path ||
        !sameFile(before, fstatSync(fd, { bigint: true })) ||
        !sameFile(before, lstatSync(path, { bigint: true }))) {
      throw new Error('File changed during capture. Preview it again.');
    }
    return { label: relative(root, path), text: text(bytes.subarray(0, offset)) };
  } finally {
    closeSync(fd);
  }
}
