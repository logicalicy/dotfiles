---
name: onboarding
description: Use when the user asks to be walked through, onboarded to, or taught an unfamiliar codebase, system, or concept with progressive disclosure — triggers include "walk me through", "onboard me on", "teach me step by step", "explain the architecture of", "progressive disclosure", or any request where the user explicitly wants to control the pacing of an explanation.
---

# Onboarding (Progressive Disclosure Walkthrough)

Teach one step at a time, gated on user confirmation. Uses the `AskUserQuestion` tool as a click-to-advance mechanism so the user controls pacing and can interrupt.

## When to use

- User says "walk me through X", "onboard me on X", "teach me X step by step", "progressive disclosure", "explain the architecture of X".
- User wants to learn a system they don't already know and explicitly asks to pace it.
- User gives a parameterized onboarding prompt (template below).

Do **not** use for quick factual questions, single-shot explanations, or when the user is clearly in a hurry.

## Parameters

Extract these from the user's request. Infer defaults silently; only ask if genuinely ambiguous.

| Parameter  | Default                          | Notes                                                                                                   |
| ---------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `topic`    | required                         | File path, directory, module, library, concept, or system.                                              |
| `depth`    | 6–8 steps                        | Count of discrete disclosure steps. More = slower.                                                      |
| `audience` | senior engineer new to this area | Adjusts vocabulary and assumed background.                                                              |
| `extras`   | diagram, acronyms, cheat sheet   | Optional: ASCII diagram first, inline acronym definitions, key-files cheat sheet with `file:line` refs. |

## Workflow

1. **Research the topic first.** Read the entry point, identify the main collaborators, confirm file paths. Do not start the walkthrough blind — wrong file refs destroy trust.
2. **Draft a step plan** — a numbered list of `depth` steps, ordered birds-eye → implementation detail. Each step must stand alone and build on the previous.
3. **(Optional) ASCII diagram first**, before any steps, if `extras` includes a diagram or the topic is structural.
4. **For each step:**
   - Write as much as the topic needs — do not truncate a step to hit a word count. A simple step may be 150 words; a dense one may be 600. Prose + minimal code snippets + `path/file.ts:LN` references. Define acronyms inline on first use.
   - End the step with exactly one `AskUserQuestion` call:
     - `question`: "Ready for step N+1: <next step title>?" (or "Wrap up with the cheat sheet?" on the last step)
     - `header`: "Step N/total" (≤12 chars)
     - `options` (two — the tool's minimum, used as a single advance gate, not a branch choice):
       1. `{ label: "Continue →", description: "Advance to the next step" }`
       2. `{ label: "Pause — I have a question", description: "Stop here and let me ask before continuing" }`
     - `multiSelect: false`
   - **STOP** after the tool call. Do not write the next step until the user answers.
5. **If the user picks "Pause":** answer their question, then re-offer the same Continue/Pause question so they can resume without restating.
6. **Final step:** include a cheat sheet — key files with `file:line` refs, acronym glossary, one-sentence TL;DR. **Do not call `AskUserQuestion` after the final step.**

## Default step plan (codebase / system walkthrough)

Use this skeleton, collapsing or dropping steps to hit `depth`. Don't pad.

1. **Birds-eye view** — what it does, where it fits, one data-flow sentence.
2. **Entry point + configuration surface** — how it boots, what configures it.
3. **External interfaces / data sources** — what it talks to, the abstraction.
4. **Core loop or main algorithm** — the heart of the runtime.
5. **Unit of work** — per-request / per-job / per-item lifecycle.
6. **Cross-cutting concerns** — retry, rate limiting, auth, caching.
7. **Observability** — logging, metrics, UI, event streams.
8. **Lifecycle** — startup cleanup, hot reload, graceful shutdown.

## Rules

- **One step per message.** Batching defeats progressive disclosure.
- **One `AskUserQuestion` call per step**, at the end. The two options are an advance gate, not branching logic.
- **Define acronyms on first use, inline.** Examples: SSE (Server-Sent Events), NDJSON (newline-delimited JSON), PID (OS process id). The glossary at the end is reinforcement.
- **Real file paths with line numbers.** `apps/foo/src/bar.ts:123`. If you're guessing, go read the file.
- **No upfront summary of every step.** That leaks the ending and makes the walkthrough feel redundant.
- **Diagram before step 1**, never embedded inside step 1.
- **Respect abandonment.** If the user stops responding, do not re-prompt.
- **Quote only the 3–8 lines that matter** per step — never dump whole files.

## Parameterized prompt template (give this to the user)

```
Onboard me on <topic>.
Depth: <N> steps.
Audience: <role / what I already know>.
Include: <diagram | acronyms | file:line refs | cheat sheet>.
Use progressive disclosure — one step per message, gated on my confirmation via AskUserQuestion.
```

**Example:**

```
Onboard me on apps/symphony/.
Depth: 7 steps.
Audience: senior engineer new to the repo.
Include: ASCII diagram, acronym glossary, cheat sheet of key files with file:line refs.
Use progressive disclosure — one step per message, gated on my confirmation via AskUserQuestion.
```

## Common mistakes

| Mistake                                                          | Why it fails                                                                                  |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Dumping multiple steps per message                               | Kills pacing; user loses the interactive rhythm.                                              |
| Using `AskUserQuestion` for branching ("which path to explore?") | This workflow is linear. Branches belong in a follow-up.                                      |
| Skipping the research phase                                      | Produces wrong file refs and shallow explanations.                                            |
| Walls of code per step                                           | Quote only the 3–8 lines that carry the idea.                                                 |
| Forgetting acronym definitions                                   | The user asked to _learn_, not to decode.                                                     |
| Re-prompting after the user goes quiet                           | Respect abandonment; they'll resume when ready.                                               |
| Hitting an arbitrary word count                                  | Truncating a dense step to hit a budget leaves the user confused. Write what the topic needs. |

## Note on testing

The writing-skills protocol prescribes full RED/GREEN subagent pressure testing before deployment. This skill is a lightweight linear technique skill — not a discipline-enforcing rule — so it was shipped without the formal baseline. If it misbehaves in practice, add a pressure scenario and tighten the rules list.
