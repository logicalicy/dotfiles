---
name: testing-conventions
description: Shapes regression tests and test reviews around readable, table-driven cases, observable behaviour and reproducible verification.
---

# Testing conventions

- **Runtime.** Keep the project's test runner. Use `describe()` and `it.each()` in Vitest or Jest. With native Node tests, use `describe()`, `it()` and named case tables for repeated scenarios.
- **Structure.** Group by behaviour or interface. Keep files focused on a small number of substantive behaviour groups with descriptive case names.
- **Coverage.** Test realistic normal inputs, boundary cases and the smallest reproduction of confirmed bugs. Consolidate cases that share setup and assertion logic.
- **Assertions.** Assert observable results or exported values. Check actual generated content rather than unrelated source text or comments.
- **Boundaries.** Exercise the real public entry point. Inject controlled fixtures for external tools and failures. Preserve exact inputs, expected outputs and relevant side effects.
- **Verification.** Run the targeted suite and relevant integration checks. Record actual exit status and pending live checks. Clean up test-owned resources.
