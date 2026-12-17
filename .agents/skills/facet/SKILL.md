---
name: facet
description: Structures solution design, system design and implementation handoffs using Flows, Acceptance, Contracts, Engineering and Tests (FACET).
---

# FACET

Use FACET as a practical mnemonic for taking a problem from user intent to verifiable design. Start with the outcome, constraints, assumptions and scope. Adapt the depth to the time available.

| Step | Questions to answer |
|---|---|
| Flows (F) | Who acts, what triggers the journey, and how does it succeed or recover? |
| Acceptance (A) | What observable outcomes and measurable limits define success? |
| Contracts (C) | What are the inputs, outputs, preconditions, postconditions, invariants and failure guarantees? |
| Engineering (E) | Which components, data boundaries and interfaces support the flows? What trade-offs drive the choices? |
| Tests (T) | Which reproducible checks prove each acceptance criterion and contract? |

## Design workflow

- **Clarify.** Ask about workload, latency, reliability, budget or scope only when the answer could change the design. State remaining assumptions.
- **Trace.** Give flows and acceptance criteria identifiers when writing a handoff. Link contracts and tests to those identifiers.
- **Compare.** Explain a consequential architecture choice, a viable alternative and the trade-off. Sketch a sequence or component diagram where helpful.
- **Verify.** Cover relevant normal paths, boundaries, retries and failures. Distinguish proposed targets from measured results.
- **Review.** Assess the proposed design against each FACET step. Identify the most consequential gap and request clarification where it affects the design. For a written handoff, include a brief design and acceptance-to-test mapping.

## Worked example

Design an endpoint that accepts appointments and survives a retried request.

| Step | Example answer |
|---|---|
| F | A customer books a slot, receives a confirmation and may retry after a network timeout. |
| A | A1: a successful request creates one appointment. A2: repeating the same request returns the same confirmation. A3: a competing booking cannot claim an occupied slot. A4: unauthenticated, missing-key and changed-payload requests fail without creating a booking. A5: an aborted transaction leaves the key available for a retry. |
| C | Require an authenticated user, slot ID and idempotency key. Preserve one booking per slot. Repeating the same key and payload for that user returns the original confirmation without creating another booking. Reject unauthenticated requests, missing keys and reuse of a key with a changed payload without creating a booking. An aborted transaction leaves neither a booking nor a key reservation. |
| E | Use a database transaction and unique constraints on the slot and user-scoped idempotency key. Look up or reserve the key before creating the booking. Persist the request fingerprint and confirmation atomically with the booking. Wait for an in-flight transaction on the same key to complete, or return a retryable response on a bounded wait timeout. Replay the confirmation only when the stored fingerprint matches. Reject mismatches without creating a booking. If the first transaction aborts, its reservation rolls back and a retry may acquire the key. |
| T | A1: verify one booking and its confirmation. A2: simulate a timeout after commit and retry the same request, verifying the original confirmation and one booking. Also send concurrent requests with the same key. Verify one booking and the same confirmation after any retryable response. A3: send concurrent requests with distinct keys for one slot, verifying one succeeds and one fails. A4: submit each invalid request and verify rejection with no additional booking. A5: force a rollback after reserving the key, then retry and verify one booking and confirmation. |

## Additional design review

- **Scenario.** For an asynchronous document upload service, check how clients resume after failure, how access boundaries are enforced, and how the guarantees can be verified.
- **Assessment.** For each step, mark missing, partial or demonstrated and cite evidence from the design. Check how the design changes when a stated constraint changes.
