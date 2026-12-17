---
name: verify-and-replay
description: Runs a change through its normal entry point and records a repeatable check with fixed input and expected output.
---

# Verify and replay

- **Starting state.** Use the ordinary entry point from a clean or explicitly described state.
- **Expected result.** Set the expectation first. Use realistic fixed input and a relevant adverse case or the smallest bug reproduction.
- **Record.** Capture working directory, prerequisites, exact command, input, expected and observed results, and exit status.
- **Regression.** Turn a confirmed wrong-result case into a repeatable test when practical.
- **Handoff.** Give an exact replay for executable checks. Name any missing prerequisite and the person who can resolve it.
