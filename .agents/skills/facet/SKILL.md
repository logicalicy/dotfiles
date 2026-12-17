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
| A | A1: a successful request creates one appointment. A2: repeating the same request returns the same confirmation. A3: a competing booking cannot claim an occupied slot. A4: unauthenticated, missing-key and changed-payload requests fail without creating a booking. |
| C | Require an authenticated user, slot ID and idempotency key. Preserve one booking per slot. Reject unauthenticated requests, missing keys and reuse of a key with a changed payload without creating a booking. |
| E | Use a database transaction, a unique slot constraint and a persisted idempotency record. A synchronous response is simple, but latency depends on database availability. |
| T | Check A1 with a valid request, A2 with a duplicate after a simulated timeout, and A3 with concurrent competing requests. Check A4 with each invalid request and verify that no additional booking was created. |

- **Design review.** For an asynchronous document upload service, check how clients resume after failure, how access boundaries are enforced, and how the guarantees can be verified.
- **Assessment.** For each step, mark missing, partial or demonstrated and cite evidence from the design. Check how the design changes when a stated constraint changes.
