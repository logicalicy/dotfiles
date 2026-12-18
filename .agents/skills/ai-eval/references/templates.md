# Template use

Copy the relevant TypeScript templates into the consuming application's eval tests.

- **Prerequisites.** Vitest and Zod 4 must be available in the consuming project. Reuse its provider adapter for any real-model calls.

## Register cases

Create a `*.test.ts` file, import the registration function and pass your application adapter.

```ts
import { ragCases } from "./rag";
import { runRagEval, judge } from "./app-eval-adapter";

ragCases(runRagEval, judge);
```

- **Adapter.** Bridge the application's normal entry point to the template's observation type. Capture actual retrieval IDs, tool events and persisted state from the application. Avoid manufacturing expected values.
- **Isolation.** Use controlled tools and isolated test state.
- **Semantic checks.** Use the [judge adapter](../assets/judge.ts) when exact assertions cannot establish correctness.

## Replay cases

| Mode | Inject |
|---|---|
| Scripted | Fixture model at the application boundary; keep the rest of the path real. |
| Real-model | Existing model client. |

- **Registration.** Use separate tests or tags for scripted and real-model runs.
- **Controls.** Retain positive cases and assertions that reject deliberately wrong observations. Extend the templates with the application's golden data.

## Verify

- **Run.** Use the project's normal test command, such as `vitest run path/to/eval.test.ts`, and its TypeScript check.
- **Expect.** Positive cases pass, adverse controls reject bad observations, and the suite completes successfully.
