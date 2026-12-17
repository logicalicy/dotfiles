---
name: review-plan-cross-model
description: Challenges a saved implementation plan with a second model when the user requests independent plan review.
---

# Cross-model plan review

- **Input.** Confirm the saved plan and explicitly selected context. Check references locally.
- **Approval.** Prepare a bundle with a pinned model using the README command. Show its exact payload, scope and digest. Obtain approval before using the automated or manual route.
- **Challenge.** Ask **What realistic input would make this produce a plausible but wrong result?** Require a starting state, predicted result, expected result and a corrective plan change. Treat missing conditions or acceptance checks as findings.
- **Repair.** Verify findings against the goal, plan and source evidence. Revise confirmed in-scope issues while preserving user decisions and approval boundaries.
- **Report.** Recheck the revised plan. Give the finding, change, reviewer identity when known and anything still open.
