---
name: create-commit-msg
description: Use when user asks to commit, wants a commit message, says "give me the commit", or branch protection blocks a direct commit. Outputs copy-pasteable git add + git commit commands instead of running them.
---

# Create Commit Message

Output `git add` and `git commit` commands for the user to copy-paste and run themselves.

## When to Use

- User says "commit", "give me the commit", "commit one liner"
- Branch protection hook blocks a direct `git commit`
- User wants to commit to a protected branch (main/master)

## Rules

- **Output commands as text** -- never run `git commit` yourself
- **No Co-Authored-By lines** -- user has explicitly banned these
- **Conventional commits** -- `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `test:`
- **Scope in parens** when clear -- `feat(agents):`, `fix(portal):`
- **One-liner unless asked otherwise**
- **Use `git add` with explicit file paths** -- never `git add .` or `git add -A`
- **Split unrelated work into separate commits** -- group files by logical unit of work, output multiple add+commit pairs

## Pre-commit risk check

Before outputting commands, scan `git status` and `git diff --cached` (plus unstaged diff for files you're about to add) for risks. Flag anything suspicious in plain text *above* the commands so the user sees it before copy-pasting.

**Secrets / credentials** -- refuse to include these files in the `git add` list and call them out:
- `.env`, `.env.*`, `*.pem`, `*.key`, `id_rsa`, `credentials.json`, `service-account*.json`, `*.p12`, `*.pfx`
- Files with names containing `secret`, `token`, `password`, `apikey`, `api_key`, `private`
- Diff hunks containing patterns that look like hardcoded secrets: `AKIA[0-9A-Z]{16}`, `ghp_`, `gho_`, `sk-`, `xox[baprs]-`, long base64 blobs assigned to `SECRET`/`TOKEN`/`KEY` variables

**Other commit risks** -- flag but let the user decide:
- Large binaries or generated artifacts (`dist/`, `build/`, `node_modules/`, `*.zip`, `*.tar.gz`, images >1MB)
- Lockfiles changing alongside unrelated work (suggest splitting)
- Files matching `.gitignore` patterns that slipped through (`git check-ignore` them)
- Debug leftovers: `console.log`, `print(`, `debugger`, `TODO`, `FIXME`, `XXX` added in the diff
- Commented-out code blocks
- Merge conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`)
- CI config (`.github/workflows/`, `.circleci/`), hooks, or `package.json` scripts changing without being the stated purpose of the commit

**Format for flagging:**

```
Risks detected before commit:
- .env.production is staged — contains secrets, excluded from commands below
- apps/api/handler.ts line 42: console.log with what looks like a user email
- Large binary dist/bundle.js (2.3MB) — should this be gitignored?

Proceed with:
git add <safe files only>
git commit -m "..."
```

If you excluded files, say so explicitly so the user knows their `git status` won't be clean after running the commands.

## Format

### Default (one-liner)

```
git add path/to/file1 path/to/file2
git commit -m "feat(scope): short description"
```

### Multiple commits (when work spans unrelated units)

```
git add path/to/feature-files
git commit -m "feat(scope): first unit of work"

git add path/to/other-files
git commit -m "chore(scope): second unit of work"
```

### Multi-line message (use when user asks, or message needs a body)

Write the message to a tmp file, then commit with `-F`:

```
cat > /tmp/cm.txt << 'EOF'
feat(scope): short summary

Longer explanation of why this change was made.
EOF
git add path/to/files
git commit -F /tmp/cm.txt
```
