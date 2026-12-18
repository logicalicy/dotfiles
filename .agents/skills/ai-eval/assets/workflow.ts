// Checks a component and the resulting multi-step workflow state.
import { expect, it } from "vitest";
import { z } from "zod";

const Intent = z.enum(["approve", "review"]);
const State = z.object({ steps: z.array(z.string()), approved: z.boolean() });
const cases = [
  { tag: "valid", amount: 10, intent: "approve", steps: ["classify", "approve"], approved: true },
  { tag: "boundary", amount: 1000, intent: "review", steps: ["classify", "queue"], approved: false },
];
export type WorkflowAdapter = { classify: (amount: number) => Promise<unknown>; run: (amount: number) => Promise<unknown> };

function check(fixture: typeof cases[number], raw: unknown) {
  expect(State.parse(raw)).toEqual({ steps: fixture.steps, approved: fixture.approved });
}

export function workflowCases(adapter: WorkflowAdapter) {
  it.each(cases)("component: $tag", async fixture => {
    expect(Intent.parse(await adapter.classify(fixture.amount))).toBe(fixture.intent);
  });
  it.each(cases)("end-to-end: $tag", async fixture => check(fixture, await adapter.run(fixture.amount)));
  it("rejects a workflow that bypasses review", () => {
    expect(() => check(cases[1], { steps: cases[1].steps, approved: false })).not.toThrow();
    expect(() => check(cases[1], { steps: ["classify", "approve"], approved: true })).toThrow();
  });
}
