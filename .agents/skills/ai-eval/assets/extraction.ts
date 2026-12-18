// Checks normalised fields, absent values and semantic extraction.
import { expect, it } from "vitest";
import { z } from "zod";
import { expectSemanticPass, type Judge } from "./judge";

const Output = z.object({ quantity: z.number().int().nonnegative(), date: z.iso.date().nullable(), note: z.string() }).strict();
const cases = [
  { tag: "happy", text: "Two boxes on 4 May 2026, fragile.", quantity: 2, date: "2026-05-04", note: "fragile" },
  { tag: "missing", text: "One box, keep dry.", quantity: 1, date: null, note: "keep dry" },
];
type Fixture = typeof cases[number];
export type ExtractionAdapter = (text: string) => Promise<unknown>;

function check(fixture: Fixture, raw: unknown) {
  const result = Output.parse(raw);
  expect(result.quantity).toBe(fixture.quantity);
  expect(result.date).toBe(fixture.date);
  return result;
}

export function extractionCases(run: ExtractionAdapter, judge: Judge) {
  it.each(cases)("$tag", async fixture => {
    const result = check(fixture, await run(fixture.text));
    await expectSemanticPass(judge, {
      task: "Extract handling instructions", output: result.note,
      rubric: "Preserve the source instruction without inventing details.",
      evidence: { source: fixture.text, expected: fixture.note },
    });
  });
  it("rejects invented dates and incorrect quantity", () => {
    const good = { quantity: 1, date: null, note: "keep dry" };
    expect(() => check(cases[1], good)).not.toThrow();
    expect(() => check(cases[1], { ...good, date: "2026-05-05" })).toThrow();
    expect(() => check(cases[1], { ...good, quantity: 2 })).toThrow();
  });
}
