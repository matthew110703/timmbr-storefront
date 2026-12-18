import { describe, expect, it } from "vitest";
import { invoicePendingMessage } from "./invoice-status";

describe("invoicePendingMessage", () => {
  it("returns null when PDF is ready", () => {
    expect(
      invoicePendingMessage({
        id: "inv",
        invoiceNumber: "INV-1",
        status: "ISSUED",
        pdfStatus: "READY",
        issuedAt: "2026-01-01",
      }),
    ).toBeNull();
  });

  it("describes processing state", () => {
    expect(
      invoicePendingMessage({
        id: "inv",
        invoiceNumber: "INV-2",
        status: "ISSUED",
        pdfStatus: "PROCESSING",
        issuedAt: "2026-01-01",
      }),
    ).toMatch(/INV-2/);
  });
});
