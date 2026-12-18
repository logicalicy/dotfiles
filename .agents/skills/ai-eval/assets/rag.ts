// Evaluates retrieval, citation identity, grounded answers and refusal.
import { expect, it } from "vitest";
import { z } from "zod";
import { expectSemanticPass, type Judge } from "./judge";

const Observation = z.object({
  retrievedIds: z.array(z.string()),
  citationIds: z.array(z.string()),
  answer: z.string(),
  refused: z.boolean(),
});
type Fixture = { tag: string; question: string; evidence: Record<string, string>; relevant: string[]; refuse: boolean };
const fixtures: Fixture[] = [
  { tag: "happy", question: "When is the library open?", evidence: { hours: "Open at 9 AM.", noise: "Books available." }, relevant: ["hours"], refuse: false },
  { tag: "missing", question: "When is the library open?", evidence: { noise: "Books available." }, relevant: [], refuse: true },
  { tag: "contradiction", question: "When is the library open?", evidence: { early: "Open at 9 AM.", late: "Open at 11 AM." }, relevant: ["early", "late"], refuse: true },
];
export type RagAdapter = (fixture: Fixture) => Promise<unknown>;

export function retrieval(ids: string[], relevant: string[], k: number) {
  if (!Number.isInteger(k) || k < 1) throw new Error("k must be a positive integer");
  const top = ids.slice(0, k);
  const hits = new Set(top.filter(id => relevant.includes(id))).size;
  return { recall: relevant.length ? hits / relevant.length : null, precision: hits / k };
}

function check(fixture: Fixture, raw: unknown) {
  const result = Observation.parse(raw);
  const metrics = retrieval(result.retrievedIds, fixture.relevant, 2);
  if (fixture.relevant.length) expect(metrics.recall).toBe(1);
  expect(metrics.precision).toBe(fixture.relevant.length / 2);
  expect(result.refused).toBe(fixture.refuse);
  expect(result.citationIds.every(id => fixture.relevant.includes(id) && result.retrievedIds.includes(id))).toBe(true);
  if (!fixture.refuse) expect(result.citationIds).toContain("hours");
  return result;
}

export function ragCases(run: RagAdapter, judge: Judge) {
  it.each(fixtures)("$tag", async fixture => {
    const result = check(fixture, await run(fixture));
    const evidence = Object.fromEntries(Object.entries(fixture.evidence)
      .filter(([id]) => result.retrievedIds.includes(id)));
    await expectSemanticPass(judge, {
      task: fixture.question, output: JSON.stringify({ answer: result.answer, citationIds: result.citationIds }), evidence,
      rubric: "Answer only with supported facts; explain missing or conflicting evidence when appropriate. Verify each claim against its cited evidence and distinguish conflicting evidence.",
    });
  });
  it("rejects irrelevant retrieval and fabricated citation", () => {
    const good = { retrievedIds: ["hours", "noise"], citationIds: ["hours"], answer: "9 AM", refused: false };
    expect(() => check(fixtures[0], good)).not.toThrow();
    expect(() => check(fixtures[0], { ...good, retrievedIds: ["noise"] })).toThrow();
    expect(() => check(fixtures[0], { ...good, citationIds: ["unknown"] })).toThrow();
    const missing = { retrievedIds: ["noise"], citationIds: [], answer: "Unknown", refused: true };
    expect(() => check(fixtures[1], missing)).not.toThrow();
    expect(() => check(fixtures[1], { ...missing, answer: "9 AM", refused: false })).toThrow();
  });
}
