---
name: declarative-code
description: Guides implementation and review towards declarative code, SOLID design, cohesive modules and extensible adapter boundaries.
---

# Declarative code

- **Preference.** Choose declarative code first, functional transformations next, then imperative control flow where the operation genuinely needs it.
- **Data and rules.** Express choices through lookup tables, explicit configuration, schemas and exhaustive cases. Keep defaults intentional and handle invalid values explicitly.
- **Transformations.** Use collection operations and pure functions where they clarify inputs and outputs. Prefer immutable results. Keep necessary mutation local, with a brief reason when it is surprising.
- **Single responsibility.** Give each module a coherent reason to change. Keep domain behaviour independent of transport, persistence and presentation.
- **Adapter contracts.** Put external services behind narrow interfaces. Select adapters through a registry or explicit dependency. Each replacement must satisfy the same contract. Add providers through implementation and registration.
- **Dependency injection.** Pass external clients, clocks, storage, configuration and other variable dependencies through parameters or narrow interfaces. Assemble concrete implementations at the application boundary. Keep domain logic independent of global state. Use defaults only when they are meaningful for every caller.
- **Testability.** Substitute boundary dependencies with small deterministic fixtures. Keep pure calculations directly callable. Introduce an injection point when behaviour must vary or a dependency creates side effects.
- **Coupling.** Store shared configuration, limits and prompt text beside the responsibility that owns them. Keep prompt files separate from execution code. Extract reusable logic when it reduces duplication without coupling unrelated features.
- **Simplicity.** Prefer the smallest useful interface. Avoid speculative frameworks, hidden branching and unnecessary classes.
- **Review.** Name a concrete maintenance or correctness problem. Verify behaviour through the ordinary entry point after refactoring.
