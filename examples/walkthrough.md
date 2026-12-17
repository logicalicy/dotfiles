# Import events without duplicates

1. **Clarify.** Use goal-discovery. A retry with the same event ID and content must count once. Distinct IDs can share a timestamp. Conflicting content for the same ID must be rejected.
2. **Plan.** Propose treating the timestamp as the unique key. Ask review-plan-cross-model to challenge the plan.
3. **Counterexample.** Two distinct events can arrive at 10:00. Deduplication by timestamp discards one. Revise the plan to group by event ID and compare repeated records with the first accepted event.
4. **Implement.** Use declarative-code for the grouping and decision rules. Ask review-code-cross-model to review the patch or named implementation and test files. Verify each finding.
5. **Replay.** Run `node examples/event-import.mjs examples/events.json`. Expect accepted, duplicate, accepted, conflict. Exactly two events count as accepted.
6. **Handoff.** Use summarize-work. Include the command and expected results under QA steps.
