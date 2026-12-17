// Checks Cursor launch constraints and response parsing.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { reviewResult, runCursor } from '../scripts/adapters/cursor.mjs';
import { model } from './helpers.mjs';

describe('Cursor adapter', () => {
  [
    ['unknown model', '{"result":"Observed finding"}', 'unknown'],
    ['observed model', '{"result":"Observed finding","model":"grok-4.5"}', model],
  ].forEach(([name, output, expected]) => {
    it(`preserves ${name} attribution`, () => assert.equal(reviewResult(output, model).observedModel, expected));
  });

  [
    ['malformed output', 'incomplete', /JSON review result/],
    ['provider failure', '{"is_error":true,"result":"failed"}', /no usable/],
  ].forEach(([name, output, expected]) => {
    it(`rejects ${name}`, () => assert.throws(() => reviewResult(output, model), expected));
  });

  it('review uses the normal Cursor session and one approved payload from an empty directory', () => {
    const seen = [];
    const payload = 'A synthetic plan\n';
    const receipt = runCursor({ payload, model }, (program, args, options) => {
      assert.deepEqual(readdirSync(options.cwd), []);
      assert.equal(options.env, undefined);
      seen.push({ program, args, cwd: options.cwd });
      return { status: 0, stdout: '{"result":"One finding"}' };
    });
    assert.equal(seen.length, 1);
    assert.equal(seen[0].program, 'cursor-agent');
    assert.deepEqual(seen[0].args, [
      '--print', '--mode', 'ask', '--sandbox', 'enabled', '--trust',
      '--model', model, '--output-format', 'json', payload,
    ]);
    assert.equal(existsSync(seen[0].cwd), false);
    assert.equal(receipt.findings, 'One finding');
  });

  it('review cleans its temporary directory and does not retry a failed CLI call', () => {
    const attempts = [];
    assert.throws(() => runCursor({ payload: 'fixture', model }, (program, args, options) => {
      attempts.push(options.cwd);
      return { status: 2, stderr: 'fixture failure' };
    }), /Cursor review failed/);
    assert.equal(attempts.length, 1);
    assert.equal(existsSync(attempts[0]), false);
  });
});
