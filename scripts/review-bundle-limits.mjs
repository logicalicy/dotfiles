// Defines byte limits for the approved reviewer payload and its stored bundle.
// The UTF-8 JSON sent to the reviewer contains instructions and selected inputs.
export const MAX_REVIEW_PAYLOAD_BYTES = 64 * 1024;
// The saved JSON bundle contains the payload string and its approval digest.
export const MAX_SERIALIZED_REVIEW_BUNDLE_BYTES = MAX_REVIEW_PAYLOAD_BYTES * 2 + 1024;
