# Findings: cart

Wrong contents or amounts in the cart. Evidence and status terms are defined in [findings-index.md](findings-index.md).

---

## CA-1. Removing an item removes the first one instead

- **Evidence:** Reproduced (2026-12-27, Chrome and automated test)
- **Status:** Fixed (2026-12-27, commit `94412fa`)

**Where:** `src/store/cart.js`, `removedFromCart`. The list of item keys was built from the item being removed, so every position matched and the first was always chosen.

**Impact:** customers can order something they removed, and lose something they wanted.

**How it was reproduced:** put two products in the cart and remove the second. The first disappears.

**Solution applied:** each key is now built from its own cart item.

**How it was checked:** `src/store/cart.test.js` fails on the old code and passes now. The fix was also checked in Chrome with a fake API.

---

## CA-2. Editing an amount and then adding the product gives a wrong amount

- **Evidence:** Reproduced (2026-12-27, Chrome and automated test)
- **Status:** Fixed (2026-12-27, commit `94412fa`)

**Where:** `src/components/cartItemCard.js` stored the typed amount as text. `src/store/cart.js`, `addedToCart`, then joined the two amounts instead of adding them.

**Impact:** customers can order far more than they meant to. Decimal amounts could also be sent to the API, which accepts them (server finding VO-2).

**How it was reproduced:** set an amount to 3 in the cart, then add one more of the same product. The amount becomes 31.

**Solution applied:** the cart stores a whole number. Adding also converts amounts that older versions saved as text.

**How it was checked:** `src/store/cart.test.js` covers the edit and the addition. Both tests fail on the old code and pass now. The fix was also checked in Chrome with a fake API: 3 plus 1 gives 4.
