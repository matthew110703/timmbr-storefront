"use client";

import { useRef, useState } from "react";
import { Button, toast } from "@timmbr/ui";
import { strings } from "@/app/strings";
import { invoiceApi } from "@/lib/api/browser";
import type { InvoiceDownload } from "@/lib/api/types";
import type { IssuedReadyInvoice } from "@/lib/orders/issued-ready-invoice";

function openInvoicePdf(file: InvoiceDownload): void {
  const anchor = document.createElement("a");
  anchor.href = file.downloadUrl;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

export function DownloadInvoiceButton({
  invoice,
}: {
  invoice: IssuedReadyInvoice;
}) {
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);

  async function onClick() {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    try {
      const file = await invoiceApi.download(invoice.orderId);
      openInvoicePdf(file);
    } catch {
      toast.error(strings.orders.detail.invoiceError);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant="primary"
      size="sm"
      disabled={pending}
      onClick={onClick}
    >
      {strings.orders.detail.downloadInvoice}
    </Button>
  );
}
