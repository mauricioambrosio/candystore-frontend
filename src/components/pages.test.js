import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route } from "react-router-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import Flavors from "./flavors";
import ProductPage from "./productPage";
import ProfileForm from "./profileForm";
import api from "../store/middleware/api";
import reducer from "../store/reducer";
import { loggedInWithJwt } from "../store/auth";
import { productsReceived } from "../store/products";
import http from "../store/services/http";

// answers come from here, so the tests need no server
jest.mock("../store/services/http", () => ({
  __esModule: true,
  default: { request: jest.fn() },
}));

const custom = { pid: 0, name: "Custom", price: 0.39, active: 1 };
const lollipop = { pid: 1, name: "Lollipop", price: 1.25, active: 1 };
let store;

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = jest.fn();
  store = configureStore({ reducer, middleware: [api] });
});

const answer = (answers) =>
  http.request.mockImplementation(({ url, method, data }) =>
    url in answers
      ? Promise.resolve({ data: method === "put" ? { ...answers[url], ...data } : answers[url] })
      : Promise.reject(new Error("no answer for " + url))
  );

const open = (url, path, component) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[url]}>
        <Route path={path} component={component} />
      </MemoryRouter>
    </Provider>
  );

test("the customize page works when it is the first page visited", async () => {
  answer({ "/flavors": [{ fid: 1, name: "Mint", price: 0.1, active: 1 }], "/products": [custom] });
  open("/flavors", "/flavors", Flavors);
  expect(await screen.findByText("Customize ($0.39)")).toBeInTheDocument();
  expect(await screen.findByText("Mint($0.1)")).toBeInTheDocument();
});

test("the customize page says so when products cannot be loaded", async () => {
  answer({ "/flavors": [] });
  open("/flavors", "/flavors", Flavors);
  expect(await screen.findByText("Not available right now.")).toBeInTheDocument();
});

test("the product page does not show a code comment", async () => {
  answer({ "/reviews/pid/1": [] });
  store.dispatch(productsReceived([lollipop]));
  open("/productpage/1", "/productpage/:id", ProductPage);
  expect(await screen.findByText("Lollipop")).toBeInTheDocument();
  expect(screen.queryByText(/show review card/)).toBeNull();
});

const saveProfile = async (birthdate) => {
  store.dispatch(loggedInWithJwt({ token: "test-token", rid: -1 }));
  answer({ "/users/me": { uid: 1, firstname: "Test", lastname: "User", birthdate } });
  open("/profile", "/profile", ProfileForm);
  await screen.findByDisplayValue("Test");
  fireEvent.click(screen.getByRole("switch"));
  fireEvent.click(screen.getByText("Save"));
  await waitFor(() =>
    expect(http.request).toHaveBeenCalledWith(expect.objectContaining({ method: "put" }))
  );
  return http.request.mock.calls.find(([request]) => request.method === "put")[0].data;
};

test("an employee without an SSN sends null, not an empty text", async () => {
  store.dispatch(loggedInWithJwt({ token: "test-token", rid: 1 }));
  answer({ "/employees/me": { eid: 1, firstname: "Test", lastname: "Employee", ssn: null } });
  open("/profile", "/profile", ProfileForm);
  await screen.findByDisplayValue("Test");
  fireEvent.click(screen.getByRole("switch"));
  fireEvent.click(screen.getByText("Save"));
  await waitFor(() =>
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ method: "put", data: expect.objectContaining({ ssn: null }) })
    )
  );
});

test("a profile without a birthdate can be saved", async () => {
  expect((await saveProfile(null)).birthdate).toBeNull();
});

test("saving a profile keeps its birthdate", async () => {
  const saved = await saveProfile("1990-05-17T00:00:00.000Z");
  expect(saved.birthdate.toISOString()).toBe("1990-05-17T00:00:00.000Z");
});
