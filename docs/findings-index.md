# Findings index

Every known problem in the Candy Store client, one line each. Details are in the category files.
Last updated: 2026-12-27.

Problems in the API are tracked in the server project's own findings docs.

## How to read this

**Evidence** says how sure we are:

| Level | Meaning |
|---|---|
| Reproduced | Triggered on purpose, with the steps recorded |
| Observed | Seen directly in the code, a command's output or a running app, but not triggered on purpose |
| Suspected | Inferred, not confirmed |

**Status** says what has been done: Open, In progress, Fixed, Won't fix.

Each finding lives in the file for its **root cause**. Other files only link to it.

## Findings

| ID | Finding | Evidence | Status | File |
|---|---|---|---|---|
| SE-1 | An expired login is not handled | Reproduced | Fixed | [session](findings-session.md) |
| CA-1 | Removing an item removes the first one instead | Reproduced | Fixed | [cart](findings-cart.md) |
| CA-2 | Editing an amount and then adding the product gives a wrong amount | Reproduced | Fixed | [cart](findings-cart.md) |
| BT-1 | The client could not be built with the old build tool | Reproduced | Fixed | [build-tooling](findings-build-tooling.md) |
| BT-2 | The client and the API both used port 3000 | Observed | Fixed | [build-tooling](findings-build-tooling.md) |
| BT-3 | The only test was the template's | Observed | In progress | [build-tooling](findings-build-tooling.md) |
| BT-4 | The build tool is no longer maintained, and packages have known vulnerabilities | Observed | Open | [build-tooling](findings-build-tooling.md) |
| BT-5 | The `.env` files were in git | Observed | Fixed | [build-tooling](findings-build-tooling.md) |
| PG-1 | A profile without a birthdate cannot be saved | Reproduced | Fixed | [pages](findings-pages.md) |
| PG-2 | The customize page crashes when it is the first page visited | Reproduced | Fixed | [pages](findings-pages.md) |
| PG-3 | The product page shows a code comment | Reproduced | Fixed | [pages](findings-pages.md) |
| PG-4 | Visitors will see an error popup when the database is down | Observed | Open | [pages](findings-pages.md) |
| PG-5 | An employee without an SSN may not be able to save their profile | Reproduced | Fixed | [pages](findings-pages.md) |
