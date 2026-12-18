# Dotfiles

Portable agent skills for everyday software engineering, from clarifying a task to reviewing code and handing off verified results.

## Get started

**One prompt.** Open a coding agent in your new project and paste:

```text
Install the project-local engineering skills and review tools from https://github.com/logicalicy/dotfiles into this repository, following its README. Preserve existing files and rules, check the installation without sending a model prompt, and list the available skills.
```

**Manual setup.** Clone or open this repository, then run from its root. Use a fresh project directory or review existing files before copying.

```sh
project=/path/to/your/project
mkdir -p "$project/.agents/skills" "$project/.agents/review-tools"
cp -R .agents/skills/. "$project/.agents/skills/"
cp -R scripts/. "$project/.agents/review-tools/"
if [ ! -e "$project/AGENTS.md" ]; then
  cp .agents/templates/AGENTS.md "$project/AGENTS.md"
fi
```

- **Discovery.** Invoke skills by name when your client discovers `.agents/skills`. Otherwise, ask it to read the skill's `SKILL.md`. AI eval is opt-in; in Codex its policy disables implicit invocation.
- **Existing projects.** Merge the required starter rules into any existing `AGENTS.md`. Install locally in the project.
- **Migration.** The commit message and onboarding skills live in `.agents`. The former repo-local Claude settings, hooks, status line and plugins were removed.

## Skills

| Skill | When to use |
|---|---|
| [FACET](.agents/skills/facet/SKILL.md) | Structure system design and implementation handoffs. |
| [HHH AI evals](.agents/skills/hhh-ai-evals/SKILL.md) | Design LLM evaluation suites using nine failure modes. |
| [AI eval](.agents/skills/ai-eval/SKILL.md) | Implement and run AI evaluations on demand with `$ai-eval`. |
| [Goal discovery](.agents/skills/goal-discovery/SKILL.md) | Clarify behaviour and acceptance criteria. |
| [Plan review](.agents/skills/review-plan-cross-model/SKILL.md) | Challenge a plan with a second model. |
| [Code review](.agents/skills/review-code-cross-model/SKILL.md) | Review a local diff, patch or files. |
| [PR review](.agents/skills/review-pr-cross-model/SKILL.md) | Review a pinned GitHub PR. |
| [Declarative code](.agents/skills/declarative-code/SKILL.md) | Design cohesive, extensible code with explicit dependencies. |
| [Code readability](.agents/skills/code-readability/SKILL.md) | Improve names, control flow and one-line file-purpose comments. |
| [Error handling](.agents/skills/error-handling/SKILL.md) | Validate boundaries and handle failures explicitly. |
| [Testing conventions](.agents/skills/testing-conventions/SKILL.md) | Write focused, table-driven tests. |
| [Scannable writing](.agents/skills/scannable-writing/SKILL.md) | Write concise and usable technical instructions. |
| [Verify and replay](.agents/skills/verify-and-replay/SKILL.md) | Produce a repeatable verification command. |
| [Summarize work](.agents/skills/summarize-work/SKILL.md) | Prepare an evidence-based handoff or PR body. |
| [Commit message](.agents/skills/create-commit-msg/SKILL.md) | Generate safe, explicit commit commands. |
| [Onboarding](.agents/skills/onboarding/SKILL.md) | Learn a system one layer at a time. |

## Review a plan or change

Follow the [review execution guide](.agents/skills/review-code-cross-model/references/review-execution.md) for prerequisites, provider and model selection (including the default Cursor adapter), prepare commands for all input modes, authorisation, payload inspection, digest verification and reviewer execution. Install the complete skills pack and review tools together so all linked instructions and scripts are available.

## Extend the review tools

- **Providers.** Add an adapter implementing `acceptsModel(model)` and `review({ payload, model })` in [scripts/adapters](scripts/adapters/). Register it in [the adapter registry](scripts/adapters/index.mjs).
- **Limits.** Review payload and bundle limits live in `scripts/review-bundle-limits.mjs`. Subprocess defaults live in `scripts/command-limits.mjs`.
- **Prompts.** Edit the review instructions in [scripts/prompts](scripts/prompts/). They remain part of the inspected payload.
- **Tests.** Run `node --test tests/*.test.mjs` to check the provider contract, digest verification and source capture.

## Replay a concrete example

```sh
node examples/event-import.mjs examples/events.json
node --test tests/*.test.mjs
```

`examples/events.json` contains the synthetic event retry, distinct ID and conflict fixture.

Expect **accepted, duplicate, accepted, conflict**. A retry counts once and distinct event IDs survive identical timestamps. Follow the [walkthrough](examples/walkthrough.md) from goal discovery to handoff.
