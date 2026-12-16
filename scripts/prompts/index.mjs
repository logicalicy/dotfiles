// Loads review instructions and combines them with the input boundary prompt.
import { readFileSync } from 'node:fs';

const load = filename => readFileSync(new URL(filename, import.meta.url), 'utf8').trim();
const instructions = Object.freeze({
  plan: load('./plan.md'),
  code: load('./code.md'),
});
const boundary = load('./boundary.md');

export function reviewInstructions(kind) {
  return [instructions[kind === 'plan' ? 'plan' : 'code'], boundary].join('\n\n');
}
