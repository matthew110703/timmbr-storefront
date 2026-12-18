import { describe, expect, it } from "vitest";
import {
  ORDER_FILTERS,
  activityEventTitle,
  orderNumber,
  orderReference,
  orderStatusDisplay,
  orderTracker,
  parseOrderFilter,
  paymentMethodLabel,
  paymentStatusDisplay,
} from "./orders";

describe("order helpers", () => {
  it("formats the order id as a TMB reference", () => {
    expect(orderNumber("8f2a91c3-77b0-4e2a-9c1d-000000000000")).toBe(
      "#TMB-8F2A91C3",
    );
  });

  it("prefers core orderNumber for display", () => {
    expect(
      orderReference({
        id: "8f2a91c3-77b0-4e2a-9c1d-000000000000",
        orderNumber: "#TMB-8F2A91C3",
      }),
    ).toBe("Order #TMB-8F2A91C3");
  });

  it("maps activity event types to customer titles", () => {
    expect(activityEventTitle("ORDER_DISPATCHED")).toBe("Dispatched");
    expect(activityEventTitle("CUSTOMER_UPDATE")).toBe("Message from timmbr");
  });

  it("maps payment providers", () => {
    expect(paymentMethodLabel("RAZORPAY")).toBe("Razorpay");
    expect(paymentMethodLabel(null)).toBeNull();
  });

  it("parses the filter from the query, defaulting to all", () => {
    expect(parseOrderFilter("active")).toBe("active");
    expect(parseOrderFilter(["closed", "x"])).toBe("closed");
    expect(parseOrderFilter("nope")).toBe("all");
    expect(parseOrderFilter(undefined)).toBe("all");
    expect(ORDER_FILTERS.active).toEqual([
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
    ]);
  });

  it.each([
    ["PENDING", "warning"],
    ["CONFIRMED", "success"],
    ["PROCESSING", "secondary"],
    ["SHIPPED", "info"],
    ["DELIVERED", "success"],
    ["CANCELLED", "subtle"],
    ["RETURNED", "warning"],
  ] as const)("maps order status %s to the %s tone", (status, tone) => {
    expect(orderStatusDisplay(status).tone).toBe(tone);
    expect(orderStatusDisplay(status).label).toBeTruthy();
  });

  it("maps payment statuses", () => {
    expect(paymentStatusDisplay("PAID")).toEqual({
      label: "Paid",
      tone: "success",
    });
    expect(paymentStatusDisplay("FAILED").tone).toBe("destructive");
  });

  it.each([
    ["PENDING", 0, false, 5],
    ["CONFIRMED", 1, false, 5],
    ["PROCESSING", 2, false, 5],
    ["SHIPPED", 3, false, 5],
    ["DELIVERED", 5, false, 5],
    ["CANCELLED", 1, true, 2],
    ["RETURNED", 5, true, 6],
  ] as const)(
    "tracker for %s: current %i, failed %s, %i steps",
    (status, current, failed, count) => {
      const tracker = orderTracker(status);
      expect(tracker.current).toBe(current);
      expect(tracker.failed).toBe(failed);
      expect(tracker.steps).toHaveLength(count);
    },
  );
});
