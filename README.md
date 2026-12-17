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

- **Discovery.** Invoke skills by name when your client discovers `.agents/skills`. Otherwise, ask it to read the skill's `SKILL.md`.
- **Existing projects.** Merge the required starter rules into any existing `AGENTS.md`. Install locally in the project.
- **Migration.** The commit message and onboarding skills live in `.agents`. The former repo-local Claude settings, hooks, status line and plugins were removed.

## Skills

| Skill | When to use |
|---|---|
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

- **Requirements.** Node.js 24. Git for diffs. An authenticated GitHub CLI for PR mode.
- **Reviewer.** Use your signed-in Cursor CLI; choose an exact Grok model ID from `cursor-agent models`. Other review providers can be added through the adapter registry.
- **Location.** Run from the target project's root. Use `scripts/review.mjs` when running directly from this checkout.

### 1. Prepare and approve

```sh
review_dir=$(mktemp -d)
model=your-grok-model-id
node .agents/review-tools/review.mjs prepare plan \
  --file plan.md --model "$model" --bundle "$review_dir/plan.json"
```

| Input | Prepare arguments |
|---|---|
| Saved plan and context | `plan --file plan.md --context requirements.md` |
| Tracked staged and unstaged changes | `local` |
| Scoped local diff | `local --path src/event-import.js` |
| Supplied unified patch | `patch --file change.diff` |
| Explicit files including untracked files | `files --file src/event-import.js --file test/event-import.js` |
| Pinned GitHub pull request | `pr --pr https://github.com/OWNER/REPO/pull/NUMBER --account YOUR_LOGIN` |

- **Options.** Supply `--model` and `--bundle` for every mode. Provider defaults to Cursor; use `--provider cursor` to select it explicitly.
- **Scope.** Select text files inside the project. Use `--partial` for a manually narrowed patch or file set. Path-filtered diffs are partial automatically. An empty diff creates no bundle. For payloads over 64 KiB, select a narrower scope.
- **Approval.** Inspect the exact preview and approve its printed SHA-256. Keep bundles in a temporary directory.

### 2. Run the reviewer

```sh
node .agents/review-tools/review.mjs run \
  --bundle "$review_dir/plan.json" --approve APPROVED_SHA256
```

- **Automated.** The Cursor adapter uses Ask mode, the built-in sandbox and an empty directory. Cursor retains its usual user configuration. Choose settings appropriate to the approved material.
- **Manual.** Print the same approved bytes and paste them into a new Cursor or Grok Build chat with the specified model.

```sh
node .agents/review-tools/review.mjs manual \
  --bundle "$review_dir/plan.json" --approve APPROVED_SHA256
```

### 3. Verify and act

Check findings against the actual project. Record the reviewed scope and model identity when known. Apply confirmed local fixes when requested and rerun the affected checks.

## Extend the review tools

- **Providers.** Add an adapter implementing `acceptsModel(model)` and `review({ payload, model })` in [scripts/adapters](scripts/adapters/). Register it in [the adapter registry](scripts/adapters/index.mjs).
- **Limits.** Review payload and bundle limits live in `scripts/review-bundle-limits.mjs`. Subprocess defaults live in `scripts/command-limits.mjs`.
- **Prompts.** Edit the review instructions in [scripts/prompts](scripts/prompts/). They remain part of the approved payload.
- **Tests.** Run `node --test tests/*.test.mjs` to check the provider contract, approval gates and source capture.

## Replay a concrete example

```sh
node examples/event-import.mjs examples/events.json
node --test tests/*.test.mjs
```

`examples/events.json` contains the synthetic event retry, distinct ID and conflict fixture.

Expect **accepted, duplicate, accepted, conflict**. A retry counts once and distinct event IDs survive identical timestamps. Follow the [walkthrough](examples/walkthrough.md) from goal discovery to handoff.
