import { configureStore } from "@reduxjs/toolkit";

import api from "./api";
import reducer from "../reducer";
import http from "../services/http";
import { redirectTo } from "../services/navigation";
import { addToCart, cartPostFailed, postCart } from "../cart";
import { isLoggedIn, loggedInWithJwt } from "../auth";

// answers come from here, so the tests need no server
jest.mock("../services/http", () => ({
  __esModule: true,
  default: { request: jest.fn() },
}));
jest.mock("../services/navigation", () => ({ redirectTo: jest.fn() }));

const item = { pid: 1, name: "Lollipop", price: 1.25, flavors: [], amount: 2 };
let store;
let actions;

beforeEach(() => {
  localStorage.clear();
  actions = [];
  const record = () => (next) => (action) => {
    actions.push(action.type);
    return next(action);
  };
  store = configureStore({ reducer, middleware: [record, (s) => api(s)] });
});

const failWith = (status, data) =>
  http.request.mockRejectedValue(
    Object.assign(new Error("request failed"), { response: { status, data } })
  );

test("an expired login signs out, goes to login and keeps the cart", async () => {
  // thunks need the default middleware, so call postCart by hand
  store.dispatch(loggedInWithJwt({ token: "test-token", rid: -1 }));
  store.dispatch(addToCart(item));
  failWith(401, "Token expired.");

  await expect(postCart({})(store.dispatch, store.getState)).rejects.toThrow();

  expect(isLoggedIn()).toBe(false);
  expect(redirectTo).toHaveBeenCalledWith("/login?expired=1");
  expect(store.getState().entities.cart).toEqual([item]);
  // this action shows an alert and reloads the page
  expect(actions).not.toContain(cartPostFailed.type);
});

test("a 401 for a missing permission does not sign out", async () => {
  store.dispatch(loggedInWithJwt({ token: "test-token", rid: 1 }));
  failWith(401, "Access denied. Not allowed to perform operation.");

  await expect(
    store.dispatch({ type: "api/callBegan", payload: { url: "/orders" } })
  ).rejects.toThrow();

  expect(isLoggedIn()).toBe(true);
  expect(redirectTo).not.toHaveBeenCalled();
});
