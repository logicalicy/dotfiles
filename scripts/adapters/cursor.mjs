// Runs an authenticated Cursor review and parses the returned findings.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CURSOR } from './cursor-config.mjs';

export function reviewResult(stdout, model) {
  let result;
  try {
    result = JSON.parse(stdout);
  } catch {
    throw new Error('Cursor did not return a JSON review result.');
  }
  if (result.is_error || typeof result.result !== 'string' || !result.result.trim()) {
    throw new Error('Cursor returned no usable review findings.');
  }
  return {
    provider: CURSOR.id,
    requestedModel: model,
    observedModel: typeof result.model === 'string' && result.model.trim() ? result.model : 'unknown',
    findings: result.result,
  };
}

export function runCursor({ payload, model }, spawn = spawnSync) {
  const workspace = mkdtempSync(join(tmpdir(), 'review-workspace-'));
  try {
    const result = spawn(CURSOR.command, [
      ...CURSOR.reviewFlags,
      '--model', model, '--output-format', 'json', payload,
    ], {
      cwd: workspace,
      encoding: 'utf8',
      timeout: CURSOR.timeout,
      maxBuffer: CURSOR.maxBuffer,
    });
    if (result.error?.code === 'ENOENT') {
      throw new Error('Install Cursor CLI or use the manual review route.');
    }
    if (result.error || result.status !== 0) {
      throw new Error(`Cursor review failed (${result.error?.code ?? result.status ?? result.signal}).`);
    }
    return reviewResult(result.stdout, model);
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}

export const cursorAdapter = Object.freeze({
  id: CURSOR.id,
  acceptsModel: model => typeof model === 'string' && CURSOR.modelPattern.test(model),
  review: runCursor,
});
