---
name: ai-eval
description: Design and implement on-demand evaluations of AI applications, using concrete failure modes, labelled fixtures, deterministic assertions and calibrated semantic judges.
---

# AI eval

Explicitly invoke `$ai-eval` to build executable evaluations for an AI application.

- **Prerequisites.** Reuse the application's test runner, schemas and model adapter. Use the TypeScript, Vitest and Zod templates when compatible. Inject external clients.

## Workflow

1. **Scope failures.** Define the user, wrong result, risk and acceptance criteria. Select applicable risks with the [HHH checklist](../hhh-ai-evals/SKILL.md). Add system-specific failures and critical safety gates.
2. **Build the dataset.** Tag happy paths, edge cases and confirmed bugs by failure mode. Record input, expected behaviour, evidence and human label. Use synthetic privacy and adversarial cases. Hold out release cases from calibration.
3. **Choose graders.** Use the table below. Combine graders when a case has multiple requirements.
4. **Calibrate the judge.** Compare structured binary verdicts with human-labelled controls. Measure false accepts, false rejects and unavailable verdicts. Follow [judge calibration](references/judge.md).
5. **Replay and gate.** Run scripted regressions on PRs, real-model comparisons before release and online monitoring where useful. Follow [release evaluation](references/release.md) for metrics, trial counts and gates.

## Graders

| Grader | Use for |
|---|---|
| Zod | Output shape, types and constraints |
| Deterministic Vitest assertions | Known values, retrieved IDs, events, tool calls and final state |
| Calibrated LLM judge | Semantic correctness and evidence support |
| Human labels | Ground truth for judge calibration |

- **Runner.** Vitest can invoke each automated grader.

## Templates

Choose templates by failure mode. Load only the relevant files and adapt them to the application's normal entry point.

| Failure mode | System pattern |
|---|---|
| Missing, irrelevant or conflicting evidence; unsupported answers or citations | [RAG](assets/rag.ts) |
| Wrong or unauthorised actions; unsafe retries or prompt injection | [Tool calling](assets/tools.ts) |
| Wrong fields, normalisation, missing values or altered meaning | [Extraction](assets/extraction.ts) |
| Wrong category or routing decision | [Classification](assets/classification.ts) |
| Wrong intermediate decision or final state | [Workflow](assets/workflow.ts) |
| Forgotten corrections, conflicting preferences or cross-session disclosure | [Memory](assets/memory.ts) |

- **Integration.** Follow the [template instructions](references/templates.md) to register tests with an injected application adapter and verify positive and adverse controls.
