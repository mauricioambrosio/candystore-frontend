import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { fireEvent, render, screen } from "@testing-library/react";

import cartReducer, { addToCart, removeFromCart } from "./cart";
import AmountInput from "../components/common/amountInput";
import CartItemCard from "../components/cartItemCard";

const lollipop = { pid: 1, name: "Lollipop", price: 1.25, flavors: [], amount: 2 };
const gum = { pid: 2, name: "Gum", price: 0.5, flavors: [], amount: 1 };

test("removing an item keeps the other items", () => {
  expect(cartReducer([lollipop, gum], removeFromCart(gum))).toEqual([lollipop]);
  expect(cartReducer([lollipop, gum], removeFromCart(lollipop))).toEqual([gum]);
});

test("removing an item that is not in the cart changes nothing", () => {
  expect(cartReducer([lollipop], removeFromCart(gum))).toEqual([lollipop]);
});

test("adding to an amount saved as text adds the numbers", () => {
  const cart = cartReducer([{ ...lollipop, amount: "2" }], addToCart({ ...lollipop, amount: 1 }));
  expect(cart[0].amount).toBe(3);
});

test("adding the same item again does not pass the limit", () => {
  const cart = cartReducer([{ ...lollipop, amount: 99 }], addToCart({ ...lollipop, amount: 5 }));
  expect(cart[0].amount).toBe(100);
});

test.each([["150", 100], ["2.9", 2], ["1e3", 100], ["7", 7]])(
  "an amount typed as %s gives %d",
  (typed, amount) => {
    const onChange = jest.fn();
    render(<AmountInput value={1} onChange={onChange} />);
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: typed } });
    expect(onChange).toHaveBeenCalledWith(amount);
  }
);

test.each(["", "0", "-3"])("an amount typed as '%s' is ignored", (typed) => {
  const onChange = jest.fn();
  render(<AmountInput value={1} onChange={onChange} />);
  fireEvent.change(screen.getByRole("spinbutton"), { target: { value: typed } });
  expect(onChange).not.toHaveBeenCalled();
});

test("an amount edited in the cart is stored as a whole number", () => {
  const store = configureStore({
    reducer: (state = { entities: { cart: [lollipop] } }, action) => ({
      entities: { cart: cartReducer(state.entities.cart, action) },
    }),
  });
  render(
    <Provider store={store}>
      <CartItemCard cartItem={lollipop} />
    </Provider>
  );

  fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "5.5" } });

  expect(store.getState().entities.cart[0].amount).toBe(5);
});
