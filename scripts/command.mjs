// Runs subprocesses with bounded output and explicit error reporting.
import { spawnSync } from 'node:child_process';
import { COMMAND_TIMEOUT_MS, MAX_COMMAND_OUTPUT_BYTES } from './command-limits.mjs';

export function command(program, args, { cwd, env = process.env, maxBuffer = MAX_COMMAND_OUTPUT_BYTES } = {}) {
  const label = [program, ...args.filter(arg => /^[a-z-]+$/.test(arg)).slice(0, 1)].join(' ');
  const result = spawnSync(program, args, { cwd, env, maxBuffer, timeout: COMMAND_TIMEOUT_MS });
  if (result.error?.code === 'ENOBUFS') {
    throw new Error('Input exceeds the review size limit. Select a narrower scope.');
  }
  if (result.error || result.status !== 0) {
    throw new Error(`${label} failed (${result.error?.code ?? result.status ?? result.signal}).`);
  }
  return result.stdout;
}
