import type { Metadata } from "next";
import {
  Alert,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataList,
  DataListItem,
  DataListLabel,
  DataListValue,
  Grid,
  PageHeader,
  Price,
  Stack,
  Text,
} from "@timmbr/ui";
import { formatCurrency, formatDate } from "@timmbr/utils";
import { OrderActivityList } from "@/components/OrderActivityList";
import { OrderAddressBlock } from "@/components/OrderAddressBlock";
import { OrderLineItem } from "@/components/OrderLineItem";
import { DownloadInvoiceButton } from "@/components/DownloadInvoiceButton";
import { PaymentStatusBadge } from "@/components/OrderStatusBadge";
import { OrderTracker } from "@/components/OrderTracker";
import {
  getOrder,
  getOrderActivities,
  getOrderReviewIds,
} from "@/lib/api/account";
import { orderNumber, orderReference, paymentMethodLabel } from "@/lib/orders";
import { invoicePendingMessage } from "@/lib/orders/invoice-status";
import { issuedReadyInvoice } from "@/lib/orders/issued-ready-invoice";
import { strings } from "@/app/strings";

const t = strings.orders;

interface OrderPageProps {
  params: Promise<{ orderId: string }>;
}

export async function generateMetadata({
  params,
}: OrderPageProps): Promise<Metadata> {
  const { orderId } = await params;
  return {
    title: `${t.number(orderNumber(orderId).replace(/^#/, ""))} | timmbr`,
  };
}

export default async function OrderPage({ params }: OrderPageProps) {
  const { orderId } = await params;
  const [order, activities] = await Promise.all([
    getOrder(orderId),
    getOrderActivities(orderId),
  ]);
  const delivered = order.status === "DELIVERED";
  // A reviews outage only hides the "Edit review" state, never the order.
  const reviewIds = delivered
    ? await getOrderReviewIds(order.id).catch(() => new Map<string, string>())
    : new Map<string, string>();
  const invoice = issuedReadyInvoice(order);
  const invoicePending = invoicePendingMessage(order.invoice);
  const money = (amount: number) => formatCurrency(amount, order.currency);
  const shippingAddress = order.shippingAddress;
  const billingAddress = order.billingAddress;
  const payment = order.payments?.[0];
  const methodLabel = paymentMethodLabel(
    order.paymentMethod ?? payment?.provider ?? null,
  );
  const d = t.detail;

  return (
    <Stack gap={6}>
      <PageHeader
        as="h2"
        // Same app: LinkButton adds the /account base path.
        back={{ href: "/orders", label: d.back }}
        title={orderReference(order)}
        description={t.placedOn(
          formatDate(order.placedAt ?? order.createdAt, "dateTime"),
        )}
        actions={
          invoice ? <DownloadInvoiceButton invoice={invoice} /> : undefined
        }
      />

      {invoicePending ? (
        <Alert variant="info" size="sm">
          {invoicePending}
        </Alert>
      ) : null}

      <Card padding="lg">
        <Stack gap={4}>
          <OrderTracker status={order.status} label={d.progress} />
          {order.status === "PENDING" && order.expiresAt && (
            <Alert variant="warning" size="sm">
              {t.expiresAt(formatDate(order.expiresAt, "time"))}
            </Alert>
          )}
        </Stack>
      </Card>

      <Card sectioned padding="sm">
        <CardHeader>
          <CardTitle>{d.updates}</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderActivityList activities={activities} />
        </CardContent>
      </Card>

      <Grid cols={1} gap={6} template={{ xl: "minmax(0,1fr) 20rem" }}>
        <Card sectioned padding="sm">
          <CardHeader>
            <CardTitle>{d.items}</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack asChild gap={4}>
              <ul>
                {order.items.map((item) => (
                  <OrderLineItem
                    key={item.id}
                    item={item}
                    currency={order.currency}
                    orderId={order.id}
                    showReviewLink={delivered}
                    reviewId={
                      item.productId ? reviewIds.get(item.productId) : null
                    }
                  />
                ))}
              </ul>
            </Stack>
          </CardContent>
        </Card>

        <Stack gap={6}>
          <Card sectioned padding="sm">
            <CardHeader>
              <CardTitle>{d.summary}</CardTitle>
            </CardHeader>
            <CardContent>
              {order.installationRequired ? (
                <Text variant="body-2" foreground="muted" className="mb-3">
                  {t.installationNote}
                </Text>
              ) : null}
              <DataList size="sm" orientation="justified">
                <DataListItem>
                  <DataListLabel>{d.subtotal}</DataListLabel>
                  <DataListValue>{money(order.subtotal)}</DataListValue>
                </DataListItem>
                {order.discount > 0 && (
                  <DataListItem>
                    <DataListLabel>{d.discount}</DataListLabel>
                    <DataListValue>− {money(order.discount)}</DataListValue>
                  </DataListItem>
                )}
                <DataListItem>
                  <DataListLabel>{d.shipping}</DataListLabel>
                  <DataListValue>
                    {order.shippingFee > 0 ? money(order.shippingFee) : d.free}
                  </DataListValue>
                </DataListItem>
              </DataList>
              <DataList size="sm" orientation="justified" divided>
                <DataListItem emphasis="total">
                  <DataListLabel>{d.total}</DataListLabel>
                  <DataListValue>
                    <Price
                      amount={order.grandTotal}
                      currency={order.currency}
                      size="sm"
                      showDiscount={false}
                    />
                  </DataListValue>
                </DataListItem>
                <DataListItem>
                  <DataListLabel>{d.paymentStatus}</DataListLabel>
                  <DataListValue>
                    {payment ? (
                      <PaymentStatusBadge status={payment.status} />
                    ) : (
                      d.noPayment
                    )}
                  </DataListValue>
                </DataListItem>
                {methodLabel ? (
                  <DataListItem>
                    <DataListLabel>{d.paymentMethod}</DataListLabel>
                    <DataListValue>{methodLabel}</DataListValue>
                  </DataListItem>
                ) : null}
              </DataList>
              {order.tax > 0 && (
                <Text variant="caption" foreground="muted">
                  {d.taxIncluded(money(order.tax))}
                </Text>
              )}
            </CardContent>
          </Card>

          {shippingAddress && (
            <Card sectioned padding="sm">
              <CardHeader>
                <CardTitle>{d.shippingAddress}</CardTitle>
              </CardHeader>
              <CardContent>
                <OrderAddressBlock address={shippingAddress} />
              </CardContent>
            </Card>
          )}

          {billingAddress && (
            <Card sectioned padding="sm">
              <CardHeader>
                <CardTitle>{d.billingAddress}</CardTitle>
              </CardHeader>
              <CardContent>
                <OrderAddressBlock address={billingAddress} />
              </CardContent>
            </Card>
          )}
        </Stack>
      </Grid>
    </Stack>
  );
}
