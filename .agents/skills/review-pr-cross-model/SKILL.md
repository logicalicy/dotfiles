---
name: review-pr-cross-model
description: Reviews a named GitHub pull request with a second model using its exact pinned base and head.
---

# Cross-model pull request review

- **Target.** Use pr mode in the shared review command. Supply a full PR URL and expected GitHub login. Work from a clone whose origin matches the target.
- **Snapshot.** Resolve base and head once. Review the merge-base patch to the recorded head. Fetch missing pinned commits from the verified origin or stop. Capture a new bundle for a newer revision.
- **Review.** Follow review-code-cross-model for approval, findings and local verification.
- **Report.** Include the reviewed head and any partial scope. Use summarize-work for PR-ready text. Obtain separate authority for GitHub writes.
