// Imports events and deduplicates retries by event ID.
import { existsSync, readFileSync, realpathSync } from 'node:fs';

const eventFields = ['id', 'timestamp', 'type'];

function validate(events) {
  if (!Array.isArray(events)) throw new Error('Expected an array of events.');
  if (events.some(event => !event ||
      eventFields.some(field => typeof event[field] !== 'string' || !event[field].trim()))) {
    throw new Error('Every event needs an ID, timestamp and type.');
  }
}

const identical = (first, next) => eventFields.every(field => first[field] === next[field]);

export function importEvents(events) {
  validate(events);
  const indexed = events.map((event, index) => ({ event, index }));
  const groups = Map.groupBy(indexed, ({ event }) => event.id);
  const firstById = new Map([...groups].map(([id, [first]]) => [id, first]));

  return indexed.map(({ event, index }) => {
    const first = firstById.get(event.id);
    if (index === first.index) return { id: event.id, result: 'accepted' };
    if (identical(first.event, event)) return { id: event.id, result: 'duplicate' };
    return { id: event.id, result: 'conflict' };
  });
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === import.meta.filename) {
  try {
    const events = JSON.parse(readFileSync(process.argv[2], 'utf8'));
    console.log(JSON.stringify(importEvents(events), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
