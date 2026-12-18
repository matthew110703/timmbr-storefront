import { strings } from "@/app/strings";
import type { OrderInvoiceSummary } from "@/lib/api/types";

/** Copy when an invoice exists but the PDF is not ready to download. */
export function invoicePendingMessage(
  invoice: OrderInvoiceSummary | null | undefined,
): string | null {
  if (!invoice || invoice.status !== "ISSUED") return null;
  if (invoice.pdfStatus === "READY") return null;
  const t = strings.orders.detail.invoiceStatus;
  if (invoice.pdfStatus === "PENDING" || invoice.pdfStatus === "PROCESSING") {
    return t.preparing(invoice.invoiceNumber);
  }
  if (invoice.pdfStatus === "FAILED") {
    return t.failed(invoice.invoiceNumber);
  }
  return null;
}
