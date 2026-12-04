import { withSpan } from "./telemetry";

export interface LineItem {
  sku: string;
  qty: number;
  unitPrice: number;
  category: "food" | "books" | "electronics" | "other";
}

// EVIDENCE CX-1: high cyclomatic complexity (about 12 decision points).
// EVIDENCE COV-1: the "electronics" + coupon branch is never exercised by the tests.
export function discountRate(item: LineItem, member: boolean, coupon?: string): number {
  let rate = 0;
  if (item.qty <= 0) {
    return 0;
  }
  if (member) {
    rate += 0.05;
  }
  if (item.category === "food") {
    rate += item.qty > 10 ? 0.1 : 0.02;
  } else if (item.category === "books") {
    rate += 0.04;
  } else if (item.category === "electronics") {
    if (coupon && coupon.startsWith("TECH")) {
      rate += 0.15;
    } else {
      rate += 0.01;
    }
  }
  if (item.unitPrice > 500 && member) {
    rate += 0.03;
  }
  if (rate > 0.3) {
    rate = 0.3;
  }
  return rate;
}

export function lineTotal(item: LineItem, member: boolean, coupon?: string): number {
  const gross = item.qty * item.unitPrice;
  return Math.round(gross * (1 - discountRate(item, member, coupon)) * 100) / 100;
}

export function orderTotal(items: LineItem[], member: boolean): number {
  return withSpan("pricing.orderTotal", () => items.reduce((sum, i) => sum + lineTotal(i, member), 0));
}

// EVIDENCE LINT-1: loose equality and an explicit any.
export function isFree(value: any): boolean {
  return value == 0;
}

export function loyaltyPoints(total: number, member: boolean): number {
  if (total <= 0) {
    return 0;
  }
  const base = Math.floor(total / 10);
  return member ? base * 2 : base;
}
