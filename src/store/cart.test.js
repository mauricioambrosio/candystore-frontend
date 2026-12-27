import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { fireEvent, render, screen } from "@testing-library/react";

import cartReducer, { addToCart, removeFromCart } from "./cart";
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
