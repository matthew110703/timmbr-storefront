import { describe, expect, it } from "vitest";
import type { InvoicePdfStatus, OrderInvoiceSummary } from "@/lib/api/types";
import { issuedReadyInvoice } from "./issued-ready-invoice";

const summary = (
  status: OrderInvoiceSummary["status"],
  pdfStatus: InvoicePdfStatus,
): OrderInvoiceSummary => ({
  id: "inv-1",
  invoiceNumber: "INV_26-27_000001",
  status,
  pdfStatus,
  issuedAt: "2026-10-07T10:00:00.000Z",
});

describe("issuedReadyInvoice", () => {
  it.each([
    ["null", { id: "order-1", invoice: null }],
    ["omitted", { id: "order-1" }],
    [
      "ISSUED + PENDING",
      { id: "order-1", invoice: summary("ISSUED", "PENDING") },
    ],
    [
      "ISSUED + PROCESSING",
      { id: "order-1", invoice: summary("ISSUED", "PROCESSING") },
    ],
    [
      "ISSUED + FAILED",
      { id: "order-1", invoice: summary("ISSUED", "FAILED") },
    ],
    ["VOID + READY", { id: "order-1", invoice: summary("VOID", "READY") }],
  ])("returns null for %s", (_label, order) => {
    expect(issuedReadyInvoice(order)).toBeNull();
  });

  it("returns a proof for ISSUED + READY", () => {
    const invoice = summary("ISSUED", "READY");
    const proof = issuedReadyInvoice({ id: "order-1", invoice });
    expect(
      proof && { orderId: proof.orderId, invoiceNumber: proof.invoiceNumber },
    ).toEqual({
      orderId: "order-1",
      invoiceNumber: invoice.invoiceNumber,
    });
  });
});
