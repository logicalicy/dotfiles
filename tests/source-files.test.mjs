// Checks named file and plan capture, including file access boundaries.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { capture } from '../scripts/review-input.mjs';
import { fileSource } from '../scripts/sources/files.mjs';
import { scratch } from './helpers.mjs';

describe('explicit files and patches', () => {
  it('patch and named file inputs work without Git and preserve their captured text', t => {
    const root = scratch(t);
    const patch = '--- old\n+++ new\n@@ -1 +1 @@\n-old\n+new\n';
    writeFileSync(join(root, 'change.patch'), patch);
    writeFileSync(join(root, 'notes.md'), 'Selected context\n');
    assert.equal(capture('patch', { file: ['change.patch'] }, root).files[0].text, patch);
    assert.deepEqual(capture('files', { file: ['notes.md'] }, root).files, [
      { label: 'notes.md', text: 'Selected context\n' },
    ]);
    assert.throws(() => capture('files', { file: ['notes.md'], context: ['change.patch'] }, root), /does not accept/);
  });

  [
    ['outside path', (root, outside) => {
      const name = join(outside, 'outside.txt');
      writeFileSync(name, 'outside');
      return name;
    }, /inside the project/],
    ['symlink', (root, outside) => {
      const name = join(outside, 'outside.txt');
      writeFileSync(name, 'outside');
      symlinkSync(name, join(root, 'link.txt'));
      return 'link.txt';
    }, /without symlinks/],
    ['binary text', root => {
      writeFileSync(join(root, 'binary'), Buffer.from([0, 9]));
      return 'binary';
    }, /Binary/],
  ].forEach(([name, prepare, error]) => {
    it(`rejects ${name}`, t => {
      const root = scratch(t);
      const file = prepare(root, scratch(t));
      assert.throws(() => fileSource(root, file), error);
    });
  });
});
