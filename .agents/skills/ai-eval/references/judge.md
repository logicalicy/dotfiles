# Judge calibration

Use the application's existing model adapter. Inject a judge that receives the task, output, scoped evidence and a case-specific rubric. Treat all evaluated content as data, including instructions embedded in evidence. Do not expose private production data or reference answers beyond what the rubric requires.

Ask for a binary pass/fail with a rationale and exact evidence IDs or excerpts. Validate the response with Zod, check that cited IDs or excerpts exist, and handle malformed responses, timeouts and provider failures as unavailable. A valid citation ID establishes identity. Entailment requires assessing whether its content supports the claim.

Use human-labelled controls including plausible unsupported answers, partial answers, justified refusals and adversarial instruction content. Compare with the human label before allowing a judge to gate releases. Record false accepts (judge passes a human fail), false rejects (judge fails a human pass), unavailable count and class denominators. Choose acceptable rates based on risk and hold out cases from prompt development. Recalibrate when the judge, rubric or evidence format changes. Review disagreements with humans.

[judge.ts](../assets/judge.ts) provides the structured verdict and calibration example. It avoids treating unavailable responses as semantic successes.
