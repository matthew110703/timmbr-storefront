import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Alert,
  AlertDescription,
  LinkButton,
  MediaCard,
  PageHeader,
  Stack,
  Text,
} from "@timmbr/ui";
import { ArrowLeft, ChevronRight } from "@timmbr/icons";
import { formatDate } from "@timmbr/utils";
import { ReviewComposer, ReviewProductHeader } from "@/components/Review";
import { getOrder, getReviewEligibility } from "@/lib/api/account";
import { orderNumber } from "@/lib/orders";
import { itemTitle } from "@/lib/user";
import {
  publicAccountReviewPath,
  withInboundReturnTo,
} from "@/lib/review-return-to";
import { strings } from "@/app/strings";

const copy = strings.reviews;

export const metadata = {
  title: `${copy.newTitle} | timmbr`,
};

interface NewReviewPageProps {
  searchParams: Promise<{
    productId?: string;
    orderId?: string;
    returnTo?: string;
  }>;
}

function Shell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Stack gap={6}>
      <LinkButton
        href="/reviews"
        variant="ghost"
        size="sm"
        className="w-fit -ml-2"
        leftIcon={<ArrowLeft className="size-4" aria-hidden />}
      >
        {copy.backToReviews}
      </LinkButton>
      <PageHeader as="h2" title={title} />
      {children}
    </Stack>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <Alert variant="info">
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export default async function NewReviewPage({
  searchParams,
}: NewReviewPageProps) {
  const { productId, orderId, returnTo: inboundReturnTo } = await searchParams;
  if (!productId) {
    return (
      <Shell title={copy.newTitle}>
        <Notice>{copy.errors.missingProduct}</Notice>
      </Shell>
    );
  }

  const params = new URLSearchParams({ productId });
  if (orderId) params.set("orderId", orderId);
  if (inboundReturnTo) params.set("returnTo", inboundReturnTo);
  const eligibility = await getReviewEligibility(
    productId,
    orderId,
    publicAccountReviewPath(`/reviews/new?${params}`),
  );

  if (eligibility.existingReviewId) {
    redirect(
      withInboundReturnTo(
        `/reviews/${eligibility.existingReviewId}`,
        inboundReturnTo,
      ),
    );
  }

  if (orderId) {
    if (!eligibility.eligible) {
      return (
        <Shell title={copy.newTitle}>
          <Notice>{copy.errors.notEligible}</Notice>
        </Shell>
      );
    }
    const order = await getOrder(orderId);
    const line = order.items.find((item) => item.productId === productId);
    return (
      <Shell title={copy.newTitle}>
        <ReviewProductHeader
          title={line ? itemTitle(line.name, line.sku) : copy.newTitle}
          slug={line?.productSlug}
          thumbnailUrl={line?.thumbnail}
          variant={line?.sku}
          orderId={order.id}
          placedAt={order.placedAt ?? order.createdAt}
        />
        <ReviewComposer
          orderId={orderId}
          productId={productId}
          returnTo={inboundReturnTo}
        />
      </Shell>
    );
  }

  const orders = eligibility.orders ?? [];
  if (orders.length === 0) {
    return (
      <Shell title={copy.newTitle}>
        <Notice>{copy.errors.notEligible}</Notice>
      </Shell>
    );
  }

  if (orders.length === 1) {
    const single = orders[0]!;
    redirect(
      withInboundReturnTo(
        single.existingReviewId
          ? `/reviews/${single.existingReviewId}`
          : `/reviews/new?${new URLSearchParams({ productId, orderId: single.orderId })}`,
        inboundReturnTo,
      ),
    );
  }

  return (
    <Shell title={copy.pickOrder}>
      <Text as="p" className="text-body-2 text-muted-foreground">
        {copy.pickOrderHelp}
      </Text>
      <ul className="flex flex-col gap-3">
        {orders.map((o) => {
          const href = withInboundReturnTo(
            o.existingReviewId
              ? `/reviews/${o.existingReviewId}`
              : `/reviews/new?${new URLSearchParams({ productId, orderId: o.orderId })}`,
            inboundReturnTo,
          );
          return (
            <MediaCard
              key={o.orderId}
              as="li"
              href={href}
              linkComponent={Link}
              orientation="horizontal"
              size="sm"
              titleAs="p"
              className="rounded-lg border border-grey-200 p-3 dark:border-grey-800"
              title={strings.orders.number(orderNumber(o.orderId))}
              meta={formatDate(o.placedAt, "date")}
              aside={
                <span className="inline-flex items-center gap-1 text-body-3 font-medium text-primary">
                  {o.existingReviewId ? copy.editReview : copy.writeForOrder}
                  <ChevronRight className="size-4" aria-hidden />
                </span>
              }
            />
          );
        })}
      </ul>
    </Shell>
  );
}
