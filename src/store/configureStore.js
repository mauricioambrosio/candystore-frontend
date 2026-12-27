import { configureStore, getDefaultMiddleware } from "@reduxjs/toolkit";
import { createTransform, persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";

import rootReducer from "./reducer";
import ordersReducer from "./orders";
import myOrdersReducer from "./myOrders";
import { TOKEN_KEY } from "./auth";
import { redirectTo } from "./services/navigation";

import api from "./middleware/api";
import hardSet from "redux-persist/lib/stateReconciler/hardSet";

// orders, my orders and statistics hold personal data, so they are never saved in the browser.
// they are also dropped when loading, because older versions saved them.
// hardSet uses the loaded state as it is, so their empty state has to be put back
const withoutPersonalData = createTransform(
  ({ orders, myOrders, ...entities }) => entities,
  (entities) => ({
    ...entities,
    orders: ordersReducer(undefined, { type: "" }),
    myOrders: myOrdersReducer(undefined, { type: "" }),
  }),
  { whitelist: ["entities"] }
);

// used to make redux store persistent
const persistConfig = {
  key: "root",
  storage,
  stateReconciler: hardSet,
  transforms: [withoutPersonalData],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export default () => {
  const store = configureStore({
    // used to make redux store persistent
    reducer: persistedReducer,
    middleware: [...getDefaultMiddleware({ serializableCheck: false }), api],
  });
  const persistor = persistStore(store);

  // redux-persist saves with a delay: finish saving before the page is left,
  // or the user could still be in the browser's storage after logging out
  window.addEventListener("pagehide", () => persistor.flush());

  // the user logged out or changed in another tab: load this one again,
  // because it still holds the previous user's data
  window.addEventListener("storage", ({ key, oldValue }) => {
    if (key === TOKEN_KEY && oldValue) redirectTo(window.location.pathname);
  });

  return { store, persistor };
};
