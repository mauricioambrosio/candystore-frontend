import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route } from "react-router-dom";
import { render, screen } from "@testing-library/react";

import LoginForm from "./loginForm";

const open = (url) =>
  render(
    <Provider store={configureStore({ reducer: (state = {}) => state })}>
      <MemoryRouter initialEntries={[url]}>
        <Route path="/login" component={LoginForm} />
      </MemoryRouter>
    </Provider>
  );

test("explains why the user has to log in again", () => {
  open("/login?expired=1");
  expect(screen.getByRole("alert")).toHaveTextContent(/session expired/i);
});

test("shows no message on a normal visit", () => {
  open("/login");
  expect(screen.queryByRole("alert")).toBeNull();
});
