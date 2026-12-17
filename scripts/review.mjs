// Provides the command-line entry point for preparing, approving and running reviews.
import { existsSync, realpathSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { DEFAULT_PROVIDER, selectAdapter } from './adapters/index.mjs';
import { REVIEW_MODES } from './review-modes.mjs';
import { capture } from './review-input.mjs';
import { approvedReview, makeBundle, readApproved } from './review-bundle.mjs';

const prepareOptions = {
  bundle: { type: 'string' },
  provider: { type: 'string', default: DEFAULT_PROVIDER },
  model: { type: 'string' },
  file: { type: 'string', multiple: true },
  context: { type: 'string', multiple: true },
  path: { type: 'string', multiple: true },
  pr: { type: 'string' },
  account: { type: 'string' },
  partial: { type: 'boolean' },
};
const approvedOptions = {
  bundle: { type: 'string' },
  approve: { type: 'string' },
};

function prepare(args) {
  const [kind, ...options] = args;
  const { values } = parseArgs({ args: options, options: prepareOptions });
  if (!REVIEW_MODES.includes(kind) || !values.bundle) {
    throw new Error('Choose an input mode and provide --bundle and a pinned --model.');
  }
  selectAdapter(values.provider, values.model);
  const bundle = makeBundle(kind, values.model, capture(kind, values), { provider: values.provider });
  if (!bundle) {
    console.log('No patch changes. No review bundle created.');
    return;
  }
  writeFileSync(values.bundle, JSON.stringify(bundle), { flag: 'wx', mode: 0o600 });
  console.log(`Preview SHA-256: ${bundle.sha256}\n${bundle.payload}`);
}

function approvedArguments(args) {
  const { values } = parseArgs({ args, options: approvedOptions });
  if (!values.bundle) throw new Error('Supply the prepared bundle with --bundle.');
  return values;
}

function manual(args) {
  const { bundle, approve } = approvedArguments(args);
  process.stdout.write(readApproved(bundle, approve).payload);
}

function run(args) {
  const { bundle, approve } = approvedArguments(args);
  console.log(JSON.stringify(approvedReview(bundle, approve), null, 2));
}

function help() {
  console.log('review.mjs prepare <plan|local|patch|files|pr> --bundle PATH --model ID [--provider ID] [input options]');
  console.log('review.mjs <manual|run> --bundle PATH --approve SHA256');
}

const actions = Object.freeze({ prepare, manual, run, '--help': help });

function main(args) {
  const [action = '--help', ...rest] = args;
  if (!Object.hasOwn(actions, action)) throw new Error('Choose prepare, manual, or run.');
  actions[action](rest);
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === import.meta.filename) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`Review stopped. ${error.message}`);
    process.exitCode = 1;
  }
}
