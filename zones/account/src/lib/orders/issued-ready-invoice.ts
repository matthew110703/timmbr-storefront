import type { OrderInvoiceSummary } from "@/lib/api/types";

declare const issuedReadyBrand: unique symbol;

/** Plain fields only at runtime so the value can cross the RSC → client boundary. */
export type IssuedReadyInvoice = {
  readonly orderId: string;
  readonly invoiceNumber: string;
  readonly [issuedReadyBrand]: true;
};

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
  } as IssuedReadyInvoice;
}
