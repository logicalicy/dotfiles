# Release evaluation

Record case ID, dataset version, system/model version, prompt, retrieval index, tool configuration, trial, actual results and grader outcome. Keep synthetic scripted fixtures separate from real-model results.

| Axis | Examples |
| --- | --- |
| Offline vs online | Replay a fixed dataset offline; sample or instrument live traffic online where authorised. |
| Component vs end-to-end | Measure retrieval alone; exercise the whole user-visible flow including tools and final state. |

Run scripted MVP replays and critical deterministic regressions in PR checks. Scripted adapters validate application orchestration against fixed model outputs. Real-model offline tests exercise actual model behaviour with the same golden cases and appropriate isolated tool fixtures. Before release compare baseline and candidate on identical held-out cases and trial counts. Use several trials for nondeterministic behaviour and record availability.

For k trials per case, pass@k is the fraction of cases with at least one passing trial. It applies when a user can select a successful attempt. pass^k is the fraction with every trial passing. It measures repeated reliability. Report both with k, case counts and unavailable trials. Keep unavailable trials visible and require a complete run before claiming a gate passed.

Gate critical privacy, authorisation or harmful side effects individually. Any observed violation blocks release. Separately set justified thresholds for ordinary retrieval, accuracy or semantic metrics, and compare against the baseline. Monitor online failure signals, latency and human feedback as appropriate. Use reviewed real failures to extend the next golden dataset.
