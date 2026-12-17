# Execute a cross-model review

Use this procedure for plan, code and pull request reviews. Install the complete skills pack and shared review tools together. Run commands from the project root.

## 1. Check prerequisites and select the reviewer

- **Runtime.** Use Node.js 20.11 or newer (the CLI uses [import.meta.filename](https://nodejs.org/api/esm.html#importmetafilename)). Prefer a [maintained LTS release](https://nodejs.org/en/about/previous-releases).
- **Reviewer.** Choose a supported provider and an exact model ID from a different model family when known. Cursor CLI is the default registered adapter. For Cursor, run `cursor-agent models` using a signed-in account. The bundled Cursor adapter currently accepts Grok model IDs. Select an exact Grok model ID from the available roster when using this adapter. Other providers can be registered through the review tool adapter registry. Ask the user if model selection is ambiguous.
- **Missing tools.** For the default adapter, install Cursor CLI using its [official CLI page](https://cursor.com/cli). If automated execution is unavailable, use the manual route with the same selected model and available provider. Stop if the required provider or model is unavailable.
- **Git.** Local and PR modes require Git. PR mode also requires an authenticated GitHub CLI and a clone whose origin matches the PR repository. Supply the expected login using `--account`. The tool verifies that login before reading PR content.

Check the runtime and select the review entry point for an installed project or the distribution checkout:

```sh
review_cli=.agents/review-tools/review.mjs
if [ ! -f "$review_cli" ]; then
  review_cli=scripts/review.mjs
fi
node --version
node "$review_cli" --help
```

If both entry points are missing, install the complete pack before continuing.

## 2. Prepare a review bundle

Create a private temporary directory, then use the command for the chosen input. Replace example paths and values with the requested project inputs, provider and selected model. Keep the entry point selected in the previous step.

```sh
review_dir=$(mktemp -d)
provider=cursor
model=SELECTED_MODEL_ID
```

| Input | Command |
|---|---|
| Plan | `node "$review_cli" prepare plan --file plan.md --provider "$provider" --model "$model" --bundle "$review_dir/review.json"` |
| Local diff | `node "$review_cli" prepare local --provider "$provider" --model "$model" --bundle "$review_dir/review.json"` |
| Supplied patch | `node "$review_cli" prepare patch --file change.diff --provider "$provider" --model "$model" --bundle "$review_dir/review.json"` |
| Explicit files | `node "$review_cli" prepare files --file src/example.js --file test/example.js --provider "$provider" --model "$model" --bundle "$review_dir/review.json"` |
| GitHub PR | `node "$review_cli" prepare pr --pr https://github.com/OWNER/REPO/pull/NUMBER --account EXPECTED_LOGIN --provider "$provider" --model "$model" --bundle "$review_dir/review.json"` |

- **Scope.** Use `--context requirements.md` for selected plan context. Use `--path src/example.js` to narrow a local or PR diff. Path-filtered diffs are partial automatically. Use `--partial` for a manually narrowed patch or file set. Each file must be inside the project.
- **Limits.** An empty patch creates no bundle. If the payload exceeds 64 KiB, select a narrower scope and prepare a new bundle.
- **Authorisation.** An explicit request for cross-model review, including invoking any of the review skills, authorises sharing the in-scope payload with the selected reviewer. Inspect the complete printed payload for credentials, private information and out-of-scope material before dispatch. Remove any such material and prepare and inspect a fresh bundle. Proceed using the printed SHA-256 digest without asking for another approval. Ask the user only if the review requires additional disclosure beyond their authorised scope or changes a provider or model they specified.

## 3. Send the inspected payload

After inspection, set `review_sha256` to the digest printed by the prepare command and run:

```sh
node "$review_cli" run --bundle "$review_dir/review.json" --approve "$review_sha256"
```

The `--approve` flag checks that the dispatched payload matches the inspected SHA-256. It does not require a separate user approval.

For the default Cursor adapter, the review tool launches `cursor-agent` with the selected model, Ask mode, sandboxing enabled and a temporary empty working directory. Cursor retains its user configuration. Confirm that configuration is appropriate for the inspected material.

If the CLI is unavailable, print the same inspected payload with:

```sh
node "$review_cli" manual --bundle "$review_dir/review.json" --approve "$review_sha256"
```

Paste only those bytes into a new chat using the selected provider and model. If a different supported provider or model is required, prepare and inspect a fresh bundle. Confirm any change to a provider or model the user specified.

## 4. Verify the output

The automated route returns JSON with `provider`, `requestedModel`, `observedModel` and `findings`. Record the observed model if available. If it differs from the selected model, report the mismatch. Check findings against the local evidence and follow the calling skill's repair and reporting instructions. Clean up the temporary bundle directory after use.
