// Selects a source and captures the input for a requested review mode.
import { realpathSync } from 'node:fs';
import { fileSource } from './sources/files.mjs';
import { localSnapshot, patchText } from './sources/git.mjs';
import { prSnapshot } from './sources/github.mjs';

function explicitFiles(root, values) {
  const sources = values.file ?? [];
  const context = values.context ?? [];
  return { files: [...new Set([...sources, ...context])].map(name => fileSource(root, name)) };
}

const sourceModes = Object.freeze({
  plan: {
    options: ['file', 'context'],
    minFiles: 1,
    maxFiles: 1,
    capture: (root, values) => {
      const snapshot = explicitFiles(root, values);
      if (!snapshot.files[0].text.trim()) throw new Error('The plan is empty.');
      return snapshot;
    },
  },
  patch: {
    options: ['file'],
    minFiles: 1,
    maxFiles: 1,
    capture: (root, values) => {
      const snapshot = explicitFiles(root, values);
      patchText(snapshot.files[0].text);
      return snapshot;
    },
  },
  files: { options: ['file'], minFiles: 1, maxFiles: Infinity, capture: explicitFiles },
  local: { options: ['path'], minFiles: 0, maxFiles: 0, capture: localSnapshot },
  pr: { options: ['pr', 'account', 'path'], minFiles: 0, maxFiles: 0, capture: prSnapshot },
});
const sourceOptions = ['file', 'context', 'path', 'pr', 'account'];
const supplied = value => Array.isArray(value) ? value.length > 0 : Boolean(value);

export function capture(kind, values, cwd = process.cwd()) {
  if (!Object.hasOwn(sourceModes, kind)) throw new Error('Choose a supported input mode.');
  const mode = sourceModes[kind];
  if (sourceOptions.some(option => supplied(values[option]) && !mode.options.includes(option))) {
    throw new Error('The selected input mode does not accept these options.');
  }

  const fileCount = values.file?.length ?? 0;
  if (fileCount < mode.minFiles || fileCount > mode.maxFiles) {
    throw new Error('Supply --file once for plan or patch, or for each explicit file.');
  }
  return {
    ...mode.capture(realpathSync(cwd), values),
    partial: Boolean(values.partial || values.path?.length),
  };
}
