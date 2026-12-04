import assert from "node:assert/strict";
import fc from "fast-check";
import { discountRate, lineTotal, isFree, type LineItem } from "../src/pricing";

const book: LineItem = { sku: "B1", qty: 2, unitPrice: 20, category: "books" };

describe("discountRate", () => {
  it("returns 0 for empty quantity", () => {
    assert.equal(discountRate({ ...book, qty: 0 }, true), 0);
  });
  it("gives members an extra 5%", () => {
    assert.equal(discountRate(book, true), 0.09);
    assert.equal(discountRate(book, false), 0.04);
  });
  it("gives bulk food a bigger discount", () => {
    assert.equal(discountRate({ ...book, category: "food", qty: 12 }, false), 0.1);
    assert.equal(discountRate({ ...book, category: "food", qty: 1 }, false), 0.02);
  });
  // electronics + TECH coupon branch intentionally untested (EVIDENCE COV-1)
});

describe("lineTotal properties", () => {
  it("never exceeds the gross amount and is never negative (fast-check)", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 50 }),
        fc.double({ min: 0, max: 1000, noNaN: true }),
        fc.boolean(),
        (qty, unitPrice, member) => {
          const total = lineTotal({ sku: "P", qty, unitPrice, category: "other" }, member);
          return total >= 0 && total <= qty * unitPrice + 0.01;
        },
      ),
    );
  });
});

describe("isFree", () => {
  it("treats zero as free", () => {
    assert.equal(isFree(0), true);
    assert.equal(isFree(5), false);
  });
});

import { loyaltyPoints } from "../src/pricing";

describe("loyaltyPoints", () => {
  it("doubles points for members", () => {
    assert.equal(loyaltyPoints(100, true), 20);
  });
});
