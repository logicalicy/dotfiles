// Creates review bundles and validates the approved payload before dispatch.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import { adapters, DEFAULT_PROVIDER, selectAdapter } from './adapters/index.mjs';
import { MAX_SERIALIZED_REVIEW_BUNDLE_BYTES, MAX_REVIEW_PAYLOAD_BYTES } from './review-bundle-limits.mjs';
import { PATCH_MODES, REVIEW_MODES } from './review-modes.mjs';
import { reviewInstructions } from './prompts/index.mjs';

const APPROVAL_DIGEST_PATTERN = /^[0-9a-f]{64}$/;
const sha256 = value => createHash('sha256').update(value, 'utf8').digest('hex');
const payloadSize = text => Buffer.byteLength(text, 'utf8');

export function makeBundle(kind, model, snapshot, { provider = DEFAULT_PROVIDER, available = adapters } = {}) {
  if (!REVIEW_MODES.includes(kind)) throw new Error('Choose plan, local, patch, files, or pr.');
  selectAdapter(provider, model, available);
  if (PATCH_MODES.includes(kind) && snapshot.files[0].text === '') return null;
  const payload = JSON.stringify({
    provider,
    model,
    kind,
    scope: snapshot.partial ? 'partial' : 'selected',
    instructions: reviewInstructions(kind),
    ...(snapshot.revision ? { revision: snapshot.revision } : {}),
    inputs: snapshot.files,
  }, null, 2);
  if (payloadSize(payload) > MAX_REVIEW_PAYLOAD_BYTES) {
    throw new Error('Input exceeds 64 KiB. Capture an explicitly narrower scope.');
  }
  return { sha256: sha256(payload), payload };
}

export function readApproved(path, digest, available = adapters) {
  if (!APPROVAL_DIGEST_PATTERN.test(digest ?? '')) {
    throw new Error('Preview the payload and provide its approved SHA-256 with --approve.');
  }
  const info = lstatSync(path);
  if (!info.isFile() || info.size > MAX_SERIALIZED_REVIEW_BUNDLE_BYTES) {
    throw new Error('Expected a regular review bundle within the size limit.');
  }
  const bundle = JSON.parse(readFileSync(path, 'utf8'));
  if (typeof bundle.payload !== 'string' || payloadSize(bundle.payload) > MAX_REVIEW_PAYLOAD_BYTES ||
      sha256(bundle.payload) !== digest || bundle.sha256 !== digest) {
    throw new Error('The captured payload differs from the approved SHA-256.');
  }
  const { provider = DEFAULT_PROVIDER, model } = JSON.parse(bundle.payload);
  const adapter = selectAdapter(provider, model, available);
  return { payload: bundle.payload, model, adapter };
}

export function approvedReview(path, digest, available = adapters) {
  const { payload, model, adapter } = readApproved(path, digest, available);
  return adapter.review({ payload, model });
}
