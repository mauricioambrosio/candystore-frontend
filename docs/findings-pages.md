# Findings: pages

Problems in what a single page shows or does. Evidence and status terms are defined in [findings-index.md](findings-index.md).

---

## PG-1. A profile without a birthdate cannot be saved

- **Evidence:** Reproduced (2026-12-27, Chrome and automated test)
- **Status:** Fixed (2026-12-27, commit `94412fa`)

**Where:** `src/components/profileForm.js`. With no stored birthdate, the form filled in today's date, which its own check rejects.

**Impact:** new customers could not save any profile change until they picked a birthdate.

**How it was reproduced:** open the profile of a user with no birthdate, turn on Edit and press Save. Nothing is sent.

**Solution applied:** the birthdate stays empty and is sent as `null`. It must not be sent as empty text, which the API cannot save (server finding VO-6). `src/components/common/formDatePicker.js` now accepts an empty value.

**How it was checked:** `src/components/pages.test.js`. The test fails on the old code and passes now. A second test checks that a stored birthdate is kept.

---

## PG-2. The customize page crashes when it is the first page visited

- **Evidence:** Reproduced (2026-12-27, Chrome and automated test)
- **Status:** Fixed (2026-12-27, commit `94412fa`)

**Where:** `src/components/flavors.js` used the custom product without checking that products were loaded. Only other pages loaded them.

**Impact:** a visitor opening `/flavors` from a link saw an empty page.

**How it was reproduced:** open `/flavors` with no saved site data. The page stops with `Cannot read properties of undefined (reading 'price')`.

**Solution applied:** the page loads the products itself when they are missing. It shows "Loading..." meanwhile, or "Not available right now." if they cannot be loaded.

**How it was checked:** `src/components/pages.test.js`. Both tests fail on the old code and pass now.

---

## PG-3. The product page shows a code comment

- **Evidence:** Reproduced (2026-12-27, Chrome and automated test)
- **Status:** Fixed (2026-12-27, commit `94412fa`)

**Where:** `src/components/productPage.js`. A comment was written as page text.

**Impact:** visitors saw "show review card for each review" above the reviews.

**How it was reproduced:** open any product page.

**Solution applied:** it is now a real comment.

**How it was checked:** `src/components/pages.test.js`. The test fails on the old code and passes now.

---

## PG-4. Visitors will see an error popup when the database is down

- **Evidence:** Observed (code, 2026-12-27)
- **Status:** Open. The server change is deployed on the API that production builds now use (2026-12-27), but not on the original API.

**Where:** `src/store/services/http.js` shows "An unexpected error ocurred." for every status 500. The product, flavor, ingredient, order and statistics lists used to answer 404 when the database failed, which shows no popup. They now answer 500.

**Impact:** the new status is more accurate, but one popup appears for each failed request, so a page can show several.

**Solution:** show one message inside the page instead of a popup, and correct the spelling to "occurred".

---

## PG-5. An employee without an SSN may not be able to save their profile

- **Evidence:** Reproduced (2026-12-27, automated test for the client; the server failure was reproduced in server finding VO-6)
- **Status:** Fixed (2026-12-27, commit `6d53ca1`)

**Where:** `src/components/profileForm.js` sent an empty SSN as empty text. SSNs must be unique in the database, so only one employee can have an empty one.

**Impact:** from the second such employee on, saving the profile fails.

**How it was reproduced:** save the profile of an employee with no SSN. The request contains `ssn: ""`.

**Solution applied:** an empty SSN is sent as `null`. The server still accepts empty text; that is tracked as VO-6 there.

**How it was checked:** `src/components/pages.test.js`. The test fails on the old code and passes now. It was not tried against a real database.
