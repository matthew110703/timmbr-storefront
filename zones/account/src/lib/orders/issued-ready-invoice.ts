import type { OrderInvoiceSummary } from "@/lib/api/types";

const issuedReadyBrand = Symbol("issuedReady");

/**
 * An invoice the detail header may offer for download.
 * Only `issuedReadyInvoice` can construct it. The brand symbol is not exported.
 */
export type IssuedReadyInvoice = {
  readonly orderId: string;
  readonly invoiceNumber: string;
  readonly [issuedReadyBrand]: true;
};

/**
 * Detail-header policy. Does not mint a URL and does not call core.
 * `order.invoice` null, missing, void, or not READY → null.
 */
export function issuedReadyInvoice(order: {
  id: string;
  invoice?: OrderInvoiceSummary | null;
}): IssuedReadyInvoice | null {
  const invoice = order.invoice;
  if (!invoice) return null;
  if (invoice.status !== "ISSUED" || invoice.pdfStatus !== "READY") return null;
  return {
    orderId: order.id,
    invoiceNumber: invoice.invoiceNumber,
    [issuedReadyBrand]: true,
  };
}
