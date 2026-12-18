# Judge calibration

Use human-labelled controls to establish whether a semantic judge can reliably assess the application's output.

## Configure the judge

- **Input.** Inject the application's existing model adapter. Pass the task, output, scoped evidence and case-specific rubric.
- **Privacy.** Treat evaluated content as data, including embedded instructions. Use synthetic data in examples. Avoid exposing private production data. Include reference answers only when the rubric requires them.
- **Verdict.** Request binary pass/fail, a rationale, and exact evidence IDs or excerpts. Check with Zod that the response has the required shape and cited evidence exists.
- **Availability.** Treat malformed responses, timeouts and provider failures as unavailable.
- **Citations.** Check evidence identity deterministically. Ask the judge whether the cited evidence supports the claim.

## Calibrate

1. **Label controls.** Include supported and unsupported answers, partial answers, justified refusals and adversarial instructions.
2. **Run the judge.** Compare each verdict with its human label.
3. **Review disagreements.** Investigate false accepts and false rejects with humans. Choose acceptable rates based on risk.
4. **Hold out cases.** Reserve cases for testing beyond judge prompt development. Recalibrate when the judge, rubric or evidence format changes.

## Report results

| Outcome | Meaning |
|---|---|
| False accept | Judge passes a human-labelled failure. |
| False reject | Judge fails a human-labelled success. |
| Unavailable | Judge cannot produce a valid verdict. |

- **Counts.** Report each outcome, the number of human-labelled positives and negatives, and the applicable thresholds.
- **Template.** Use [judge.ts](../assets/judge.ts) for structured verdicts, calibration counts and failure controls.
