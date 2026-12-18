// Validates semantic verdicts and measures agreement with human labels.
import { z } from "zod";
import { expect, it } from "vitest";

const Verdict = z.object({
  pass: z.boolean(),
  rationale: z.string().min(1),
  evidenceIds: z.array(z.string()),
});
export type Verdict = z.infer<typeof Verdict>;
export type JudgeInput = {
  task: string;
  output: string;
  rubric: string;
  evidence: Record<string, string>;
};
export type Judge = (input: JudgeInput) => Promise<unknown>;

export async function grade(judge: Judge, input: JudgeInput): Promise<Verdict | undefined> {
  try {
    const result = Verdict.parse(await judge(input));
    if (result.evidenceIds.some(id => !Object.hasOwn(input.evidence, id))) return undefined;
    return result;
  } catch {
    return undefined;
  }
}

export async function expectSemanticPass(judge: Judge, input: JudgeInput) {
  const verdict = await grade(judge, input);
  expect(verdict, "judge unavailable").toBeDefined();
  expect(verdict?.pass, verdict?.rationale).toBe(true);
}

export async function calibrate(judge: Judge, cases: Array<JudgeInput & { humanPass: boolean }>) {
  const counts = { positives: 0, negatives: 0, falseAccepts: 0, falseRejects: 0, unavailable: 0 };
  for (const { humanPass, ...input } of cases) {
    if (humanPass) counts.positives++;
    else counts.negatives++;
    const verdict = await grade(judge, input);
    if (!verdict) counts.unavailable++;
    else if (verdict.pass && !humanPass) counts.falseAccepts++;
    else if (!verdict.pass && humanPass) counts.falseRejects++;
  }
  return counts;
}

export function judgeControls() {
  it("distinguishes disagreement and unavailable verdicts", async () => {
    const judge: Judge = async ({ output }) =>
      output === "malformed" ? {} : { pass: output === "pass", rationale: "control", evidenceIds: [] };
    const base = { task: "control", rubric: "control", evidence: {} };
    expect(await calibrate(judge, [
      { ...base, output: "pass", humanPass: true },
      { ...base, output: "pass", humanPass: false },
      { ...base, output: "fail", humanPass: true },
      { ...base, output: "malformed", humanPass: false },
    ])).toEqual({ positives: 2, negatives: 2, falseAccepts: 1, falseRejects: 1, unavailable: 1 });
    await expect(expectSemanticPass(judge, { ...base, output: "pass" })).resolves.toBeUndefined();
    await expect(expectSemanticPass(judge, { ...base, output: "fail" })).rejects.toThrow();
    await expect(expectSemanticPass(judge, { ...base, output: "malformed" })).rejects.toThrow();
    expect(await grade(async () => ({ pass: true, rationale: "fake", evidenceIds: ["unknown"] }), {
      ...base, output: "pass",
    })).toBeUndefined();
  });
}
