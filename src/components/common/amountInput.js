import React from "react";
import { MAX_AMOUNT, toAmount } from "../../store/cart";

// input for the amount of a product: only gives whole numbers from 1 to MAX_AMOUNT
const AmountInput = ({ value, onChange, className = "" }) => (
  <input
    className={"rounded " + className}
    type="number"
    aria-label="Amount"
    min={1}
    max={MAX_AMOUNT}
    step={1}
    style={{ width: 60 }}
    value={value}
    onChange={({ currentTarget: input }) => {
      // ignore empty and too low values, so the last good amount stays
      if (input.value >= 1) onChange(toAmount(input.value));
    }}
  />
);

export default AmountInput;
