# Findings: build tooling

Building, running and testing the client. Evidence and status terms are defined in [findings-index.md](findings-index.md).

---

## BT-1. The client could not be built with the old build tool

- **Evidence:** Reproduced (2026-12-27)
- **Status:** Fixed (2026-12-27, commit `94412fa`)

**Where:** `package.json`. `react-scripts` 4.0.2 does not work on current Node versions. The code also used `axios`, `moment`, `lodash` and `prop-types` without listing them.

**Impact:** the client could not be built from a fresh install.

**How it was reproduced:**

- Node 22, with `--openssl-legacy-provider`: the build stops with `ERR_PACKAGE_PATH_NOT_EXPORTED` (postcss).
- Node 16: the build stops with `Cannot find module 'axios'`.

**Solution applied:**

- `react-scripts` is now 5.0.1, and the missing packages are listed.
- `joi-image-extension` is removed. Nothing used it and it needs Node-only modules.
- `src/components/products.js` no longer imports `Grid`, which `react-bootstrap` does not export. `react-scripts` 5 stops the build on that.

**How it was checked:** on Node 25.8.0, `npm run build` completes with lint and source map warnings. The built site was opened in Chrome with a fake API: the product, cart and login pages work with no page errors.

---

## BT-2. The client and the API both used port 3000

- **Evidence:** Observed (2026-12-27)
- **Status:** Fixed (2026-12-27, commit `94412fa`)

**Where:** `react-scripts` uses port 3000 by default, and so does the API (`server/index.js`).

**Impact:** the two could not run together without choosing another port by hand.

**Solution applied:** `PORT=3001` in `.env.development`. It only affects `npm start`.

**How it was checked:** the development server answered on port 3001.

---

## BT-3. The only test was the template's

- **Evidence:** Observed (2026-12-27)
- **Status:** In progress. First tests added; most pages have none, and there is no CI.

**Where:** `src/App.test.js` looked for the text "learn react", which this site does not have.

**Impact:** nothing caught mistakes such as CA-1 and CA-2 ([findings-cart.md](findings-cart.md)).

**Solution:** 15 tests now cover the home, customize, product and profile pages, the cart and expired logins. Next, add tests for orders and inventory, and run them on every pull request.

**How it was checked:** `npm test` passes, 15 of 15.

---

## BT-4. The build tool is no longer maintained, and packages have known vulnerabilities

- **Evidence:** Observed (`npm audit`, 2026-12-27)
- **Status:** Open

**Where:** `package.json`. `npm audit` reports 50 issues: 4 critical, 27 high, 10 moderate and 9 low. It reported 231 before BT-1. It has not been checked which of them reach the published site.

**Impact:** `react-scripts` gets no more updates, so issues in its packages will stay.

**Solution:** move to a maintained tool such as Vite. The user chose to stay on `react-scripts` 5 for now.

---

## BT-5. The `.env` files were in git

- **Evidence:** Observed (2026-12-27, `git ls-files` and the history of the files)
- **Status:** Fixed (2026-12-27, commit `d551366`)

**Where:** `.env`, `.env.development` and `.env.production` were tracked, and `.gitignore` did not list them.

**Impact:** a secret added to one of them later would have been published. None was: their history only holds the API address, the port, and the app name and version, so it was not rewritten.

**Solution applied:** the three files are ignored and no longer tracked. `.env.example` is the template.

**Limits:** `REACT_APP_API_URL` must now be set in Heroku before the client is built there. Without it, the build succeeds but the site cannot reach the API.

**How it was checked:** `git ls-files` lists only `.env.example`. A production build on a computer with `.env.production` contains the expected address.
