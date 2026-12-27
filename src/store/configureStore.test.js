import configureStore from "./configureStore";
import { currentUserReceived, loggedInWithJwt, logout } from "./auth";
import { addToCart } from "./cart";
import { myOrdersReceived } from "./myOrders";
import { ordersReceived, statsReceived } from "./orders";
import { redirectTo } from "./services/navigation";

jest.mock("./services/http", () => ({
  __esModule: true,
  default: { request: jest.fn() },
}));
jest.mock("./services/navigation", () => ({ redirectTo: jest.fn() }));

const gum = { pid: 1, name: "Gum", price: 0.5, flavors: [], amount: 2 };
const order = { uoid: 7, firstname: "Private", del_address: "Private street" };
const stats = { total_revenue: 1234 };
const noOrders = { list: [], loading: false, stats: {}, statsLoading: false };
const noMyOrders = { list: [], loading: false };

const saved = () => localStorage.getItem("persist:root");
const start = async () => {
  const { store, persistor } = configureStore();
  while (!persistor.getState().bootstrapped) await new Promise((done) => setTimeout(done, 5));
  return { store, persistor };
};
const fill = (store) => {
  store.dispatch(addToCart(gum));
  store.dispatch(currentUserReceived({ uid: 1, firstname: "Private" }));
  store.dispatch(ordersReceived([order]));
  store.dispatch(myOrdersReceived([order]));
  store.dispatch(statsReceived(stats));
};

beforeEach(() => {
  localStorage.clear();
  redirectTo.mockClear();
});

test("orders and statistics are not saved in the browser, but the cart is", async () => {
  const { store, persistor } = await start();
  fill(store);
  await persistor.flush();
  expect(store.getState().entities.myOrders.list).toEqual([order]);
  expect(saved()).toContain("Gum");
  expect(saved()).not.toContain("Private street");
  expect(saved()).not.toContain("1234");
});

test("orders saved by older versions are removed when the site loads", async () => {
  const entities = {
    products: { list: [], loading: false },
    flavors: { list: [], loading: false },
    reviews: { list: [], loading: false },
    cart: [gum],
    orders: { list: [order], loading: false, stats, statsLoading: false },
    myOrders: { list: [order], loading: false },
  };
  localStorage.setItem("persist:root", JSON.stringify({
    entities: JSON.stringify(entities),
    auth: "{}",
    _persist: JSON.stringify({ version: -1, rehydrated: true }),
  }));

  const { store, persistor } = await start();
  expect(store.getState().entities).toEqual({ ...entities, orders: noOrders, myOrders: noMyOrders });
  await persistor.flush();
  expect(saved()).toContain("Gum");
  expect(saved()).not.toContain("Private street");
  expect(saved()).not.toContain("1234");
});

test.each([
  ["logging out", logout()],
  ["an empty current user", currentUserReceived({})],
  ["logging in", loggedInWithJwt({ token: "other-token", rid: -1 })],
])("%s clears orders and statistics, and keeps the cart", async (name, action) => {
  const { store } = await start();
  fill(store);
  store.dispatch(action);
  const { entities } = store.getState();
  expect(entities.orders).toEqual(noOrders);
  expect(entities.myOrders).toEqual(noMyOrders);
  expect(entities.cart).toEqual([gum]);
});

test("the user is out of the browser's storage as soon as the page is left", async () => {
  const { store, persistor } = await start();
  fill(store);
  await persistor.flush();
  expect(saved()).toContain("Private");

  store.dispatch(logout());
  window.dispatchEvent(new Event("pagehide"));
  expect(saved()).not.toContain("Private");
  expect(saved()).toContain("Gum");
});

test("logging out in another tab loads this one again, and a first login does not", async () => {
  await start();
  const key = "candystore:userToken";
  window.dispatchEvent(new StorageEvent("storage", { key, oldValue: null, newValue: "a" }));
  expect(redirectTo).not.toHaveBeenCalled();
  window.dispatchEvent(new StorageEvent("storage", { key, oldValue: "a", newValue: null }));
  expect(redirectTo).toHaveBeenCalledWith("/");
});
