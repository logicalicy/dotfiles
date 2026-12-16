---
name: error-handling
description: Designs explicit failure behaviour for input validation, configuration, external operations, retries and error reporting.
---

# Error handling

- **Boundary validation.** Validate external input, required configuration and assumptions before use. Distinguish valid absence, empty results and failed operations.
- **Explicit failure.** Stop when a required value or operation is invalid. Use meaningful error types or stable error codes when callers must handle different cases. Include the failed operation and a useful next action.
- **Recovery.** Catch errors where the caller can recover, translate or report them. Preserve the original cause. Only use a fallback with defined behaviour, and retry only when the operation can safely repeat.
- **External tools.** Reproduce a failure with the same inputs before changing credentials or remote resources. Check the tool, version, working directory and configuration route.
- **Consistency.** Keep state consistent after partial failures. Await required operations and expose failures before reporting success.
- **Reporting.** Write command failures to stderr and give a nonzero exit status. Keep credentials and sensitive data out of messages and logs.
- **Verification.** Test normal results, invalid inputs and external failure paths. Confirm that a failure cannot appear as plausible success.
