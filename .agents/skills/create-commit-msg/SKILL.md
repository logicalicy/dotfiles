---
name: create-commit-msg
description: Proposes copy-pasteable Git commands when the user asks for a commit message, a commit command, or help with a protected branch.
---

# Create a commit message

- **Inspect.** Read Git status, staged changes and the relevant unstaged changes.
- **Protect.** Exclude credentials, keys, environment secret files and suspected secrets. If unsafe or unrelated files are staged, stop before proposing a command that would commit them. Flag large artefacts, debug leftovers, conflicts, ignored files and unrelated settings.
- **Commands.** Print commands for the user to run. Use shell-safe, explicit paths with `git add -- <paths>`.
- **Message.** Use a Conventional Commit subject with a useful scope. Omit co-author trailers. Give a one-liner for the ordinary case or a commit message file for a longer message.
- **Groups.** Split unrelated changes into separate commits.
