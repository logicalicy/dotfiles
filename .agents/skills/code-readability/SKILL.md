---
name: code-readability
description: Makes implementations and code reviews easier to understand through precise names, simple control flow, file-purpose descriptions and purposeful comments.
---

# Code readability

- **Names.** Name values for their domain role. Prefer verbs for actions, explicit scopes for lookups and predicates for booleans. Follow the project's language conventions for casing.
- **Control flow.** Keep functions focused. Use guard clauses for invalid or early-exit cases. Prefer straightforward steps and descriptive intermediate values.
- **Comments.** Explain a surprising constraint, invariant or trade-off. Keep inline comments to one or two lines when possible. Use public API documentation when callers need more detail.
- **Files.** Group related responsibilities and choose descriptive names. Keep generic utility modules small and search for an existing pattern before adding helpers.
- **File purpose.** Start every maintained source or test file with one sentence in a comment that states its responsibility. Use simple technical English, an active verb and at most 25 words. Place it after any required shebang or file directive. For formats that prohibit comments, describe the file in the nearest README. Update the sentence when the responsibility changes.
- **Review.** Replace unclear placeholders, repetitive narration and avoidable nesting. Preserve behaviour and check the changed code through its usual entry point.
