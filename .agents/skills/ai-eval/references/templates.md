# Template use

Copy only the relevant TypeScript templates into the consuming application's eval tests. They assume Vitest and Zod 4 are available there. Add a `*.test.ts` file that imports the registration function and passes the real application adapter, e.g.

```ts
import { ragCases } from "./rag";
import { runRagEval, judge } from "./app-eval-adapter";

ragCases(runRagEval, judge);
```

The adapter bridges the application's ordinary entry point to the illustrative observation type. Instrument real tool events, retrieval IDs and persisted state at their boundaries. Never manufacture the expected values in the adapter. Run against controlled tools and isolated test state. Actual model calls are optional and should use the existing provider adapter.

Each template has positive and adverse controls. Its control assertions demonstrate that a deliberately bad observation fails the relevant check, without making the suite intentionally red. Extend the cases with the consuming application's golden data. For a scripted replay inject a fixture model at the application boundary and keep the rest of the path real. For a real-model replay inject the existing model client.

Use separate test registration or tags for scripted and real-model checks. Run the normal test command, e.g. `vitest run path/to/eval.test.ts` and the project's TypeScript check. For semantic assertions use the [judge adapter](../assets/judge.ts).
