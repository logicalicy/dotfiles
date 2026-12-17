// Checks event deduplication, conflicts and the command-line example.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { importEvents } from '../examples/event-import.mjs';

const first = { id: 'event-a', timestamp: '2026-01-01T10:00:00Z', type: 'created' };
const second = { ...first, id: 'event-b' };
const conflict = { ...first, type: 'updated' };

describe('event import', () => {
  [
    ['no input', [], []],
    ['retry', [first, { ...first }], ['accepted', 'duplicate']],
    ['different ID at the same time', [first, second], ['accepted', 'accepted']],
    ['conflict then retry', [first, conflict, { ...first }], ['accepted', 'conflict', 'duplicate']],
  ].forEach(([name, events, expected]) => {
    it(name, () => assert.deepEqual(importEvents(events).map(event => event.result), expected));
  });

  [
    ['non-array', {}, /array/],
    ['missing ID', [{ timestamp: first.timestamp, type: first.type }], /ID/],
    ['null item', [null], /ID/],
  ].forEach(([name, input, expected]) => {
    it(`rejects ${name}`, () => assert.throws(() => importEvents(input), expected));
  });

  it('replays the canonical example through its normal CLI', () => {
    const text = execFileSync(process.execPath, ['examples/event-import.mjs', 'examples/events.json'], {
      cwd: new URL('../', import.meta.url), encoding: 'utf8',
    });
    assert.deepEqual(JSON.parse(text), [
      { id: 'evt-1', result: 'accepted' },
      { id: 'evt-1', result: 'duplicate' },
      { id: 'evt-2', result: 'accepted' },
      { id: 'evt-1', result: 'conflict' },
    ]);
  });
});
