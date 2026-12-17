// Defines Cursor model selection, launch flags and subprocess limits.
import { MAX_COMMAND_OUTPUT_BYTES } from '../command-limits.mjs';

export const CURSOR = Object.freeze({
  id: 'cursor',
  command: 'cursor-agent',
  modelPattern: /^(?:[a-z\d]+-)*grok(?:-[a-z\d.]+)+$/i,
  reviewFlags: Object.freeze(['--print', '--mode', 'ask', '--sandbox', 'enabled', '--trust']),
  timeout: 120_000,
  maxBuffer: MAX_COMMAND_OUTPUT_BYTES,
});
