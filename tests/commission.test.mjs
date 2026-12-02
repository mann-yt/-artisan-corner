import test from "node:test";
import assert from "node:assert/strict";
import { calculateLineCommissionPaise, calculateVendorAmountPaise } from "../src/domain/commission.js";

test("commission is rounded per line in integer paise", () => {
  assert.equal(calculateLineCommissionPaise(10000), 500);
  assert.equal(calculateLineCommissionPaise(999), 50);
  assert.equal(calculateLineCommissionPaise(1), 0);
});

test("vendor amount plus commission reconciles to the line subtotal", () => {
  for (const lineSubtotal of [0, 1, 99, 999, 10000, 100001]) {
    const fee = calculateLineCommissionPaise(lineSubtotal);
    const maker = calculateVendorAmountPaise(lineSubtotal);
    assert.equal(fee + maker, lineSubtotal);
  }
});

test("invalid paise inputs are rejected", () => {
  assert.throws(() => calculateLineCommissionPaise(-1), TypeError);
  assert.throws(() => calculateLineCommissionPaise(1.5), TypeError);
});
