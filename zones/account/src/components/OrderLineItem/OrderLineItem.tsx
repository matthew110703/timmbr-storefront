import Image from "next/image";
import { Icon, MediaCard, Price } from "@timmbr/ui";
import { Package, Pencil, Star } from "@timmbr/icons";
import { formatCurrency } from "@timmbr/utils";
import { strings } from "@/app/strings";
import type { OrderItem } from "@/lib/api/types";
import { itemTitle } from "@/lib/user";

interface OrderLineItemProps {
  item: OrderItem;
  currency: string;
  size?: "sm" | "md";
  orderId?: string;
  showReviewLink?: boolean;
  /** The user's existing review of this line, when there is one. */
  reviewId?: string | null;
}

/** Account-zone review links come back to this order page once saved. */
function reviewHref(
  orderId: string,
  productId: string,
  reviewId?: string | null,
) {
  const returnTo = `/account/orders/${encodeURIComponent(orderId)}`;
  if (reviewId)
    return `/account/reviews/${encodeURIComponent(reviewId)}?${new URLSearchParams({ returnTo })}`;
  return `/account/reviews/new?${new URLSearchParams({ orderId, productId, returnTo })}`;
}

/** Native <a> resolves from the site root. next/link without crossZone would prefix /account. */
function productHref(slug: string | null | undefined): string | undefined {
  const trimmed = slug?.trim();
  if (!trimmed) return undefined;
  return `/products/${encodeURIComponent(trimmed)}`;
}

/** One product of an order: thumbnail, name, SKU, quantity × unit price, total. */
export function OrderLineItem({
  item,
  currency,
  size = "md",
  orderId,
  showReviewLink = false,
  reviewId,
}: OrderLineItemProps) {
  const thumbnailSize = size === "sm" ? 64 : 96;

  return (
    <MediaCard
      as="li"
      href={productHref(item.productSlug)}
      orientation="horizontal"
      size={size}
      titleAs="p"
      media={
        item.thumbnail && (
          <Image
            src={item.thumbnail}
            alt=""
            width={thumbnailSize}
            height={thumbnailSize}
          />
        )
      }
      mediaFallback={
        <Icon size="lg">
          <Package />
        </Icon>
      }
      title={itemTitle(item.name, item.sku)}
      subtitle={item.sku}
      meta={strings.orders.quantity(
        item.quantity,
        formatCurrency(item.unitPrice, currency),
      )}
      aside={<Price amount={item.totalPrice} currency={currency} size="sm" />}
      footer={
        showReviewLink && orderId && item.productId ? (
          <a
            href={reviewHref(orderId, item.productId, reviewId)}
            className="inline-flex items-center gap-1 text-body-3 font-medium text-primary underline-offset-4 hover:underline"
          >
            {reviewId ? (
              <Pencil className="size-3.5" aria-hidden />
            ) : (
              <Star className="size-3.5" aria-hidden />
            )}
            {reviewId
              ? strings.reviews.editReview
              : strings.reviews.writeForOrder}
          </a>
        ) : undefined
      }
    />
  );
}
