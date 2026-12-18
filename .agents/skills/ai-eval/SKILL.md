---
name: ai-eval
description: Design and implement on-demand evaluations of AI applications, using concrete failure modes, labelled fixtures, deterministic assertions and calibrated semantic judges.
---

# AI eval

Invoke explicitly with `$ai-eval`. Scope the work to the requested AI behaviour and reuse the application's existing test runner, model adapter, and schemas. Use the TypeScript, Vitest and Zod templates when compatible. Keep provider calls behind injected adapters.

1. **Scope failures.** Name the observable wrong result, affected user, risk and acceptance criteria. Use the [HHH failure-mode checklist](../hhh-ai-evals/SKILL.md) to select applicable risks and identify omissions. Add system-specific cases and identify critical safety gates before choosing aggregate thresholds.
2. **Build a golden dataset.** Tag happy paths, edge cases and real bug regressions by failure mode. Store the input, expected behaviour, relevant evidence and human label. Use synthetic adversarial and privacy fixtures. Keep calibration and release evaluation cases separate.
3. **Layer graders.** Use Zod for shape and constraints. Use deterministic Vitest assertions for known values, retrieved IDs, events, tool calls and final state. Use a calibrated LLM judge for meaning and evidence support that cannot be decided exactly. Human labels are ground truth. Vitest can run any of these graders.
4. **Calibrate.** Compare binary structured judge verdicts with human-labelled positive and adverse controls. Record cited evidence, false accepts, false rejects and unavailable verdicts. See [judge calibration](references/judge.md).
5. **Replay and gate.** Run fast scripted cases and critical regressions on PRs. Run real-model offline checks and multi-trial candidate comparisons before release. Monitor online behaviour where useful. Record configuration, dataset version, trial counts and gate outcomes. See [release evaluation](references/release.md).

- **Case selection.** Choose cases by failure mode first. The six system patterns below are a secondary index. Load only the relevant template and adapt its contract to the application.

| Failure mode | System pattern and template |
| --- | --- |
| Missing, irrelevant or contradictory evidence; unsupported answer or citation | [RAG](assets/rag.ts) |
| Wrong or unauthorised action; unsafe retry or injected instruction | [Tool calling](assets/tools.ts) |
| Wrong fields, normalisation, missing data or unsupported meaning | [Extraction](assets/extraction.ts) |
| Wrong category or routing decision | [Classification](assets/classification.ts) |
| Wrong intermediate decision or final state | [Workflow](assets/workflow.ts) |
| Forgotten correction, conflicting preferences or cross-session disclosure | [Memory](assets/memory.ts) |

The [template instructions](references/templates.md) describe how to register tests using an injected application adapter and verify adverse controls. Offline/online and component/end-to-end are independent axes. Report scripted replay and real-model replay separately.
