// Checks review bundle creation, payload approval and adapter dispatch.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { approvedReview, makeBundle } from '../scripts/review-bundle.mjs';
import { adapters } from '../scripts/adapters/index.mjs';
import { cli, model, scratch } from './helpers.mjs';

describe('approved review payload', () => {
  it('plan preview includes the required counterexample and only selected inputs', t => {
    const root = scratch(t);
    writeFileSync(join(root, 'plan.md'), 'Plan\n');
    writeFileSync(join(root, 'context.md'), 'Important background\n');
    writeFileSync(join(root, 'omit.md'), 'Omitted control\n');
    const result = cli(root, 'prepare', 'plan', '--file', 'plan.md', '--context', 'context.md',
      '--model', model, '--bundle', 'plan.json');
    assert.equal(result.status, 0, result.stderr);
    const saved = JSON.parse(readFileSync(join(root, 'plan.json'), 'utf8'));
    const body = JSON.parse(saved.payload);
    assert.match(body.instructions, /What realistic input would make this produce a plausible but wrong result\?/);
    assert.deepEqual(body.inputs.map(input => input.label), ['plan.md', 'context.md']);
    assert.doesNotMatch(result.stdout, /Omitted control/);
    assert.ok(result.stdout.includes(saved.payload));
  });

  it('manual prints only approved bytes and survives changes to the original input', t => {
    const root = scratch(t);
    writeFileSync(join(root, 'main.js'), '42\n');
    assert.equal(cli(root, 'prepare', 'files', '--model', model, '--file', 'main.js', '--bundle', 'review.json').status, 0);
    const bundle = JSON.parse(readFileSync(join(root, 'review.json'), 'utf8'));
    writeFileSync(join(root, 'main.js'), 'changed after preview\n');
    const result = cli(root, 'manual', '--bundle', 'review.json', '--approve', bundle.sha256);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, bundle.payload);
  });
});

describe('provider and payload approval', () => {
  const source = { partial: false, files: [{ label: 'main.js', text: '42\n' }] };

  const denied = [
    ['missing approval', (bundle) => ({ bundle, digest: undefined }), /provide its SHA-256/],
    ['wrong digest', (bundle) => ({ bundle, digest: 'a'.repeat(64) }), /differs/],
    ['changed model', (bundle) => ({
      bundle: { ...bundle, payload: bundle.payload.replace(model, 'grok-5') },
      digest: bundle.sha256,
    }), /differs/],
    ['changed provider', (bundle) => ({
      bundle: { ...bundle, payload: bundle.payload.replace('"cursor"', '"other"') },
      digest: bundle.sha256,
    }), /differs/],
  ];

  denied.forEach(([name, mutate, expected]) => {
    it(`blocks ${name} before sending any material`, t => {
      const root = scratch(t);
      const original = makeBundle('files', model, source);
      const { bundle, digest } = mutate(original);
      const path = join(root, 'review.json');
      writeFileSync(path, JSON.stringify(bundle));
      const review = () => assert.fail('unapproved provider call');
      const available = { cursor: { acceptsModel: () => true, review } };
      assert.throws(() => approvedReview(path, digest, available), expected);
    });
  });

  it('rejects oversized and unsupported inputs before a provider call', () => {
    assert.throws(() => makeBundle('plan', model, { files: [{ text: '.'.repeat(65_537) }] }), /64 KiB/);
    assert.throws(() => makeBundle('files', model, source, { provider: 'other' }), /Unsupported review provider/);
    assert.throws(() => makeBundle('files', 'auto', source), /Pin a supported model/);
  });

  it('routes an approved payload to an added adapter without changing the workflow', t => {
    const root = scratch(t);
    const requests = [];
    const fixture = {
      id: 'fixture',
      acceptsModel: value => value === 'fixture-v1',
      review: request => { requests.push(request); return { findings: 'fixture result' }; },
    };
    const available = { ...adapters, [fixture.id]: fixture };
    const bundle = makeBundle('files', 'fixture-v1', source, { provider: fixture.id, available });
    const path = join(root, 'review.json');
    writeFileSync(path, JSON.stringify(bundle));
    assert.equal(JSON.parse(bundle.payload).provider, fixture.id);
    assert.equal(approvedReview(path, bundle.sha256, available).findings, 'fixture result');
    assert.deepEqual(requests, [{ payload: bundle.payload, model: 'fixture-v1' }]);
  });

  it('can still read a previously approved bundle with the original implicit provider', t => {
    const root = scratch(t);
    const body = JSON.parse(makeBundle('files', model, source).payload);
    const { provider, ...legacy } = body;
    const payload = JSON.stringify(legacy);
    const sha256 = createHash('sha256').update(payload).digest('hex');
    const path = join(root, 'review.json');
    writeFileSync(path, JSON.stringify({ sha256, payload }));
    const review = request => request;
    const available = { cursor: { acceptsModel: value => value === model, review } };
    assert.deepEqual(approvedReview(path, sha256, available), { payload, model });
  });
});
