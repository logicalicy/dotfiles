---
name: review-plan-cross-model
description: Challenges a saved implementation plan with an independent model when the user requests independent or cross-model plan review.
---

# Cross-model plan review

- **Input.** Confirm the saved plan and explicitly selected context. Check references locally.
- **Execution.** Read the [review execution guide](../review-code-cross-model/references/review-execution.md) from the installed skills pack. Use its plan mode with a supported provider and an exact model ID. Follow its payload inspection, authorisation and digest verification steps.
- **Challenge.** Ask **What realistic input would make this produce a plausible but wrong result?** Require a starting state, predicted result, expected result and a corrective plan change. Treat missing conditions or acceptance checks as findings.
- **Repair.** Verify findings against the goal, plan and source evidence. Revise confirmed in-scope issues while preserving user decisions and approval boundaries.
- **Report.** Recheck the revised plan. Give the finding, change, reviewer identity when known and anything still open.
