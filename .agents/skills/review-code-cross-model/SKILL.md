---
name: review-code-cross-model
description: Gets a second model's review of a working-tree diff, supplied patch or selected files, including in a local project.
---

# Cross-model code review

- **Input.** Choose local mode for tracked staged and unstaged changes against HEAD, patch mode for a supplied unified diff, or files mode for named files. Interpret paths from the repository root. Mark narrower scope as partial.
- **Approval.** Use the README command to prepare the bundle. Show exact bytes and obtain approval for its digest. Run the reviewer from its temporary workspace or use the approved manual route. An empty patch needs no review.
- **Findings.** Ask for location, severity, failing input or starting state, predicted and expected outcomes, and a proposed fix. Check design boundaries with declarative-code.
- **Verification.** Confirm each claim against the code. Record supported findings and evidence for material dismissals.
- **Repair.** When requested, fix only confirmed issues within scope and rerun the relevant checks.
