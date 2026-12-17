---
name: review-code-cross-model
description: Reviews a working-tree diff, patch or selected files with an independent model when the user requests cross-model code review.
---

# Cross-model code review

- **Input.** Choose local mode for tracked staged and unstaged changes against HEAD, patch mode for a supplied unified diff, or files mode for named files. Interpret paths from the repository root. Mark narrower scope as partial.
- **Execution.** Read the [review execution guide](references/review-execution.md) before preparing the review. Use the installed review CLI with a supported provider and an exact model ID. Follow its payload inspection, authorisation and digest verification steps. An empty patch needs no review.
- **Findings.** Ask for location, severity, failing input or starting state, predicted and expected outcomes, and a proposed fix. Check design boundaries with [declarative-code](../declarative-code/SKILL.md).
- **Verification.** Confirm each claim against the code. Record supported findings and evidence for material dismissals.
- **Repair.** When requested, fix only confirmed issues within scope and rerun the relevant checks.
