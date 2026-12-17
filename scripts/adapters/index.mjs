// Registers reviewer providers and selects an adapter for the requested model.
import { cursorAdapter } from './cursor.mjs';

export const DEFAULT_PROVIDER = cursorAdapter.id;

// A provider implements acceptsModel(model) and review({ model, payload }).
// The review result carries provider, requestedModel, observedModel and findings.
export const adapters = Object.freeze({
  [cursorAdapter.id]: cursorAdapter,
});

export function selectAdapter(provider, model, available = adapters) {
  if (!Object.hasOwn(available, provider)) throw new Error(`Unsupported review provider: ${provider}.`);
  const adapter = available[provider];
  if (!adapter.acceptsModel(model)) {
    throw new Error(`Pin a supported model ID for ${provider} with --model.`);
  }
  return adapter;
}
