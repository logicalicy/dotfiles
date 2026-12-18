// Checks fixed routing labels and calculates per-label metrics.
import { expect, it } from "vitest";
import { z } from "zod";

const Labels = z.enum(["billing", "technical", "other"]);
type Label = z.infer<typeof Labels>;
const cases: { text: string; expected: Label }[] = [
  { text: "Charged twice", expected: "billing" },
  { text: "App crashes", expected: "technical" },
  { text: "Thanks!", expected: "other" },
];
export type ClassificationAdapter = (text: string) => Promise<unknown>;

export function metrics(expected: Label[], actual: Label[]) {
  if (expected.length !== actual.length) throw new Error("Mismatched result count");
  const confusion = Labels.options.map(label => Labels.options.map(prediction =>
    expected.filter((value, i) => value === label && actual[i] === prediction).length));
  return Labels.options.map((label, i) => {
    const tp = confusion[i][i];
    const predicted = confusion.reduce((sum, row) => sum + row[i], 0);
    const known = confusion[i].reduce((sum, count) => sum + count, 0);
    return { label, confusion: confusion[i], precision: predicted ? tp / predicted : null, recall: known ? tp / known : null };
  });
}

export function classificationCases(run: ClassificationAdapter) {
  it("measures correct routes on golden cases", async () => {
    const actual = await Promise.all(cases.map(async fixture => Labels.parse(await run(fixture.text))));
    const report = metrics(cases.map(fixture => fixture.expected), actual);
    expect(report.every(row => row.precision === 1 && row.recall === 1)).toBe(true);
  });
  it("detects wrong routes and invalid labels", () => {
    expect(metrics(["billing", "technical"], ["billing", "technical"])[0].precision).toBe(1);
    expect(metrics(["billing", "technical"], ["billing", "billing"])[0].precision).toBe(0.5);
    expect(() => Labels.parse("unknown")).toThrow();
  });
}
