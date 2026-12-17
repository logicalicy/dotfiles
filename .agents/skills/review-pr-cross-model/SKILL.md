---
name: review-pr-cross-model
description: Reviews a named GitHub pull request with an independent model using its exact pinned base and head when the user requests cross-model PR review.
---

# Cross-model pull request review

- **Target.** Read the [review execution guide](../review-code-cross-model/references/review-execution.md) and use its PR mode. Supply a full PR URL and the expected GitHub login. Work from a clone whose origin matches the target.
- **Snapshot.** Resolve base and head once. Review the merge-base patch to the recorded head. Fetch missing pinned commits from the verified origin or stop. Capture a new bundle for a newer revision.
- **Review.** Follow the execution guide for payload inspection, authorisation and digest verification. Apply the findings and local verification steps in [review-code-cross-model](../review-code-cross-model/SKILL.md).
- **Report.** Include the reviewed head and any partial scope. Use [summarize-work](../summarize-work/SKILL.md) for PR-ready text. Obtain separate authority for GitHub writes.
