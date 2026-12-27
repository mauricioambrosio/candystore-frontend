import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route } from "react-router-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

import Cart from "./cart";
import MyOrders from "./myOrders";
import api from "../store/middleware/api";
import reducer from "../store/reducer";
import { addToCart } from "../store/cart";
import { currentUserReceived, isLoggedIn, loggedInWithJwt } from "../store/auth";
import http from "../store/services/http";
import { redirectTo } from "../store/services/navigation";

// answers come from here, so the tests need no server
jest.mock("../store/services/http", () => ({
  __esModule: true,
  default: { request: jest.fn() },
}));
jest.mock("../store/services/navigation", () => ({ redirectTo: jest.fn() }));

const CUSTOMER = -1;
const CASHIER = 1;
const gum = { pid: 1, name: "Gum", price: 0.5, flavors: [], amount: 2 };
const order = { uoid: 7, date_time: "2026-01-02T10:00:00Z", status: "Open", order_lines: {}, total_price: 1 };
let store;

beforeEach(() => {
  localStorage.clear();
  http.request.mockReset();
  window.scrollTo = jest.fn();
  window.alert = jest.fn();
  store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }).concat(api),
  });
});

const failure = (status, data) =>
  Object.assign(new Error("Request failed with status code " + status), { response: { status, data } });

const open = (component) =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Route component={component} />
      </MemoryRouter>
    </Provider>
  );

const openCart = (rid, { amount = 2, address = "1 Test Street", phone = "555 0100" } = {}) => {
  if (rid) store.dispatch(loggedInWithJwt({ token: "test-token", rid }));
  store.dispatch(currentUserReceived({ uid: 1, address, phone_number: phone }));
  store.dispatch(addToCart({ ...gum, amount }));
  open(Cart);
};

const complete = () => fireEvent.click(screen.getByText("Complete order"));
const button = () => screen.getByRole("button", { name: "Complete order" });

test("a missing address and phone number are shown beside the fields, and nothing is sent", () => {
  openCart(CUSTOMER, { address: "", phone: "" });
  complete();
  expect(screen.getByText('"Delivery address" is not allowed to be empty')).toBeInTheDocument();
  expect(screen.getByText('"Phone number" is not allowed to be empty')).toBeInTheDocument();
  expect(http.request).not.toHaveBeenCalled();
  expect(button()).toBeEnabled();
});

test("a rejected order shows the text of the backend and keeps what was typed", async () => {
  openCart(CUSTOMER);
  http.request.mockRejectedValue(failure(400, "Invalid products or flavors."));
  fireEvent.change(screen.getByLabelText("Delivery address"), { target: { value: "2 New Street" } });
  complete();

  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid products or flavors.");
  expect(screen.getByLabelText("Delivery address")).toHaveValue("2 New Street");
  expect(button()).toBeEnabled();
  expect(window.alert).not.toHaveBeenCalled();
  expect(store.getState().entities.cart).toHaveLength(1);
});

test("a failed server gives a short message, without another alert", async () => {
  openCart(CUSTOMER);
  http.request.mockRejectedValue(new Error("Network Error"));
  complete();
  expect(await screen.findByRole("alert")).toHaveTextContent(/could not confirm your order/i);
  expect(button()).toBeEnabled();
  expect(window.alert).not.toHaveBeenCalled();
});

test("an order is sent once, and empties the cart", async () => {
  openCart(CUSTOMER);
  let answer;
  http.request.mockReturnValue(new Promise((resolve) => (answer = resolve)));
  complete();
  expect(button()).toBeDisabled();
  fireEvent.submit(button().closest("form"));
  expect(http.request).toHaveBeenCalledTimes(1);
  expect(http.request.mock.calls[0][0].data).toEqual({
    cart: [{ pid: 1, flavors: [], amount: 2 }],
    ccard: null,
    del_address: "1 Test Street",
    phone_number: "555 0100",
  });

  // going to my orders is a page load, which jsdom does not support
  jest.spyOn(console, "error").mockImplementation(() => {});
  await act(async () => answer({ data: "Order completed." }));
  expect(store.getState().entities.cart).toEqual([]);
  console.error.mockRestore();
});

test("a visitor is told to log in, with a link, and keeps the cart", () => {
  openCart();
  complete();
  expect(screen.getByRole("alert")).toHaveTextContent(/log in as a customer/i);
  expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  expect(button()).toBeEnabled();
  expect(window.alert).not.toHaveBeenCalled();
  expect(store.getState().entities.cart).toHaveLength(1);
});

test("an employee is told to log in as a customer, without a link", () => {
  openCart(CASHIER);
  complete();
  expect(screen.getByRole("alert")).toHaveTextContent(/log in as a customer/i);
  expect(screen.queryByRole("link", { name: "Log in" })).toBeNull();
  expect(http.request).not.toHaveBeenCalled();
});

test("an expired login at checkout goes to the login page and keeps the cart", async () => {
  openCart(CUSTOMER);
  http.request.mockRejectedValue(failure(401, "Token expired."));
  complete();
  await waitFor(() => expect(redirectTo).toHaveBeenCalledWith("/login?expired=1"));
  expect(isLoggedIn()).toBe(false);
  expect(store.getState().entities.cart).toHaveLength(1);
  expect(screen.queryByRole("alert")).toBeNull();
});

test("an amount over the limit in an old cart is not sent until it is corrected", async () => {
  store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }).concat(api),
    preloadedState: { entities: { cart: [{ ...gum, pid: 2, amount: "150" }] } },
  });
  openCart(CUSTOMER);
  http.request.mockRejectedValue(failure(400, "Stop here."));
  complete();
  expect(screen.getByText("Choose a whole number from 1 to 100.")).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent(/amounts in your cart/i);
  expect(http.request).not.toHaveBeenCalled();

  fireEvent.change(screen.getAllByRole("spinbutton")[0], { target: { value: "100" } });
  complete();
  expect(screen.queryByText("Choose a whole number from 1 to 100.")).toBeNull();
  await screen.findByText("Stop here.");
  expect(http.request.mock.calls[0][0].data.cart[0].amount).toBe(100);
});

test("an order that is no longer open says so, and gets its real status", async () => {
  store.dispatch(loggedInWithJwt({ token: "test-token", rid: CUSTOMER }));
  let status = "Open";
  http.request.mockImplementation(async ({ method }) => {
    if (method === "get") return { data: [{ ...order, status }] };
    status = "Processed";
    throw failure(400, "Only open orders can be cancelled.");
  });
  open(MyOrders);
  fireEvent.click(await screen.findByText("Cancel"));

  expect(await screen.findByText(/\(Processed\)/)).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent("Only open orders can be cancelled.");
  expect(screen.queryByText("Cancel")).toBeNull();
});
