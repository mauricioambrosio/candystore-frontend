import { createSlice } from "@reduxjs/toolkit";
import { apiCallBegan } from "./api";
import { isUserChange } from "./auth";
import _ from "underscore";


const initialState = { list: [], loading: false, stats:{}, statsLoading: false};

const slice = createSlice({
  name: "orders",
  initialState,
  reducers: {

    // action => action handler
    ordersRequested: (orders, action) => {
      orders.loading = true;
    },
    ordersReceived: (orders, action) => {
      orders.list = action.payload;
      orders.loading = false;
    },
    // change order status
    orderStatusUpdated: (orders, action) => {
        const orderIds = orders.list.map(order => order.uoid); 
        const index = orderIds.indexOf(action.payload.uoid);

        orders.list[index].status = action.payload.status; 
    },
    ordersRequestFailed: (orders, action) => {
      orders.list = [];
      orders.loading = false;
    },
    statsRequested: (orders, action) => {
        orders.statsLoading = true;
    },
    statsReceived: (orders, action) => {
        orders.stats = action.payload;
        orders.statsLoading = false;
    },
    statsRequestFailed: (orders, action) => {
      orders.stats = {};
      orders.statsLoading = false;
      console.log(action.payload);
    }
  },
  // orders and statistics belong to the user who was logged in
  extraReducers: (builder) => builder.addMatcher(isUserChange, () => initialState),
});

// expose action handlers
export const { 
  ordersRequested, 
  ordersReceived, 
  orderStatusUpdated, 
  ordersRequestFailed, 
  statsRequested, 
  statsReceived, 
  statsRequestFailed } = slice.actions;

export const getStats = () =>
  apiCallBegan({
    url: "/stats",
    method: "get",
    onSuccess: statsReceived.type,
    onStart: statsRequested.type,
    onError: statsRequestFailed.type,
  });

export const getOrders = () =>
  apiCallBegan({
    url: "/orders",
    method: "get",
    onSuccess: ordersReceived.type,
    onStart: ordersRequested.type,
    onError: ordersRequestFailed.type,
  });

export const updateOrderStatus = (id, status) => (dispatch, getState) => {
  dispatch(
    apiCallBegan({
      url: `/orders/status/${id}`,
      method: "put",
      data: {status: status},
      onSuccess: orderStatusUpdated.type,
    })
  );
}


export default slice.reducer;
