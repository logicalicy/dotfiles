# Project working rules

- **Clarify.** Use [goal-discovery](.agents/skills/goal-discovery/SKILL.md) when ambiguity affects the result. Agree a realistic input and expected output.
- **Plan.** Save key decisions and how to verify them. Use [review-plan-cross-model](.agents/skills/review-plan-cross-model/SKILL.md) when the user wants a second opinion.
- **Design.** Apply [declarative-code](.agents/skills/declarative-code/SKILL.md), [code-readability](.agents/skills/code-readability/SKILL.md) and [error-handling](.agents/skills/error-handling/SKILL.md) when implementing or reviewing changes. Give each maintained source and test file a one-line purpose comment.
- **Writing.** Use [scannable-writing](.agents/skills/scannable-writing/SKILL.md) for skills and technical documentation.
- **Review.** Use [review-code-cross-model](.agents/skills/review-code-cross-model/SKILL.md) for local code and [review-pr-cross-model](.agents/skills/review-pr-cross-model/SKILL.md) for GitHub PRs when the user requests cross-model review. An explicit cross-model review request or review skill invocation authorises sharing its in-scope payload. Inspect the payload and verify its SHA-256 before dispatch.
- **Test.** Apply [testing-conventions](.agents/skills/testing-conventions/SKILL.md). Use [verify-and-replay](.agents/skills/verify-and-replay/SKILL.md) to exercise the normal entry point.
- **Handoff.** Use [summarize-work](.agents/skills/summarize-work/SKILL.md) and base claims on observed results.
