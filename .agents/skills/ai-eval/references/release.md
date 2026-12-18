# Release evaluation

Use fixed datasets and repeated trials to compare model behaviour before release.

## Select evaluation scope

| Axis | Options |
|---|---|
| Timing | Offline fixed-dataset replay or authorised online traffic monitoring |
| Scope | Component checks (such as retrieval) or end-to-end checks (including tools and final state) |

Choose each axis independently.

## Run checks

| Stage | Evaluation |
|---|---|
| PR | Scripted MVP replay and critical deterministic regressions |
| Before release | Real-model offline replay and repeated baseline/candidate trials on identical held-out cases |
| Production | Online failure signals, latency and human feedback where useful |

- **Scripted replay.** Inject fixed model outputs to test application orchestration.
- **Real-model replay.** Exercise actual model behaviour using the same cases and isolated tool fixtures. Report results separately from scripted replay.
- **Record.** Save case ID, dataset and system/model versions, prompt, retrieval index, tool configuration, trial, actual result and grade.

## Interpret repeated trials

| Metric | Meaning for k trials per case |
|---|---|
| pass@k | Fraction of cases with at least one passing trial. Use when the user can select a successful attempt. |
| pass^k | Fraction of cases with every trial passing. Use to measure repeated reliability. |

- **Availability.** Report k, case count and unavailable trials. Require a complete run before claiming a gate passed.

## Apply release gates

- **Critical safety.** Block release for any observed privacy violation, unauthorised action or harmful side effect.
- **Quality thresholds.** Set justified thresholds for ordinary retrieval, accuracy and semantic metrics. Compare against the baseline.
- **Regression coverage.** Add reviewed real failures to the next golden dataset.
