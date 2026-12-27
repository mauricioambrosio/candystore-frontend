# Findings: session

Login state in the browser. Evidence and status terms are defined in [findings-index.md](findings-index.md).

---

## SE-1. An expired login is not handled

- **Evidence:** Reproduced (2026-12-27, Chrome with a local server, and automated test)
- **Status:** Fixed (2026-12-27, commit `94412fa`)

**Where:** `src/store/middleware/api.js`. Server tokens last 12 hours. After that the API answers 401 `Token expired.`, which the client treated like any other failed request.

**Impact:** the user still looks logged in, but profile and order requests fail with no explanation. On `/myorders`, the user is sent to `/products`.

**How it was reproduced:** open `/myorders` with an expired token. The browser ends on `/products`, still showing the user as logged in, with no message.

**Solution applied:** for status 401 with the exact text `Token expired.`, the client signs the user out and opens `/login?expired=1`, which explains why. The cart is kept. The API also uses 401 for missing permissions, so other 401 answers do not sign anyone out.

**Limits:** the check depends on the server's exact text. If that text changes, this stops working.

**How it was checked:** `src/store/middleware/api.test.js` and `src/components/loginForm.test.js` pass. The expired-login tests fail on the old code. The built site was also checked in Chrome with a fake API: an expired login ends on the login page with the message, and the cart is kept.
