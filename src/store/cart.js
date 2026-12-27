import { createSlice } from "@reduxjs/toolkit";
import { apiCallBegan } from "./api";
import { isEmployee, isLoggedIn } from "./auth";
import _ from "underscore";

// most units of one product in an order line. the backend has the same limit
export const MAX_AMOUNT = 100;

export const MUST_LOGIN = "You must log in as a customer to complete an order.";

// carts saved by older versions may hold text, decimals or amounts over the limit
export const isValidAmount = (amount) =>
  Number.isInteger(Number(amount)) && amount >= 1 && amount <= MAX_AMOUNT;

// closest whole number that can be ordered
export const toAmount = (value) =>
  Math.min(Math.max(Math.trunc(Number(value)) || 1, 1), MAX_AMOUNT);

// cart slice for reducer
const slice = createSlice({
  name: "cart",
  initialState: [],
  reducers: {
    // action => action handler
    // clear cart after posting
    cartPosted: (cart, action) => {
      cart.length = 0;  
    },
    // cart item edited
    editedInCart: (cart, action) => {
      const toEdit = action.payload;

      // generate cart item key 
      const toEditKey = genItemKey(toEdit);

      // generate array of item keys in cart
      const cartItemKeys = cart.map(item => genItemKey(item));
      
      // if edited item is already in cart increase its amount  
      if (cartItemKeys.includes(toEditKey)) {
        const index = cartItemKeys.indexOf(toEditKey);
        cart[index].amount = toAmount(toEdit.amount);
      }
    },

    addedToCart: (cart, action) => {
      const newItem = action.payload;

      // generate cart item key based on product id and flavor ids
      const newItemKey = genItemKey(newItem);
      // generate array of item keys in cart
      const cartItemKeys = cart.map(item => genItemKey(item));
      // if added item is already in cart increase its amount
      if (cartItemKeys.includes(newItemKey)) {
        const index = cartItemKeys.indexOf(newItemKey);
        // carts saved by older versions may hold the amount as text
        cart[index].amount = toAmount(Number(cart[index].amount) + Number(newItem.amount));
      } 
      // else, add new item it to cart
      else{
        cart.push({...newItem, amount: toAmount(newItem.amount)});
      }
    },

    removedFromCart: (cart, action) => {
      const toRemove = action.payload;

      // generate cart item key based on product id and flavor ids
      const toRemoveKey = genItemKey(toRemove);
      // generate array of item keys in cart
      const cartItemKeys = cart.map(item => genItemKey(item));
      // if item is in cart remove it
      if (cartItemKeys.includes(toRemoveKey)) {
        const index = cartItemKeys.indexOf(toRemoveKey);
        cart.splice(index,1);
      }
    },
    
    clearedCart: (cart, action) => {
      cart.splice(0, cart.length);
    },
  },
});

// generate cart item key based on product id and flavor ids, to control item amount in cart  
export const genItemKey = (item) => (item.pid + "(" + item.flavors.map(flavor => flavor.fid) + ")");

// expose action handlers
export const { 
  cartPosted, 
  addedToCart, 
  removedFromCart, 
  editedInCart, 
  clearedCart } = slice.actions;


export const addToCart = (product) => addedToCart(product);
export const removeFromCart = (product) => removedFromCart(product);
export const editInCart = (product) => editedInCart(product);
export const clearCart = () => clearedCart();


// only customers can order
export const canOrder = () => isLoggedIn() && !isEmployee();

export const postCart = (cart) => (dispatch, getState) => {
  // if user is not authenticated or is employee, do not post
  if (!canOrder()) {
    throw {
      response: {
        data: MUST_LOGIN,
        status: 400,
      },
    };
  }

  return dispatch(
    apiCallBegan({
      url: "/orders",
      method: "post",
      data: cart,
      onSuccess: cartPosted.type,
    })
  );
};


export default slice.reducer;
