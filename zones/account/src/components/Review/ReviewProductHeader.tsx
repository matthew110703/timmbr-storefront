import Image from "next/image";
import { Icon, MediaCard } from "@timmbr/ui";
import { Package } from "@timmbr/icons";
import { formatDate } from "@timmbr/utils";
import { orderNumber } from "@/lib/orders";
import { strings } from "@/app/strings";

interface ReviewProductHeaderProps {
  title: string;
  /** Catalog slug; links to the live product page when present. */
  slug?: string | null;
  thumbnailUrl?: string | null;
  variant?: string | null;
  orderId: string;
  placedAt?: string | null;
  aside?: React.ReactNode;
}

/** Which product (and which order) this review is about. */
export function ReviewProductHeader({
  title,
  slug,
  thumbnailUrl,
  variant,
  orderId,
  placedAt,
  aside,
}: ReviewProductHeaderProps) {
  const number = orderNumber(orderId);
  return (
    <MediaCard
      // Native <a>: the product page lives in the catalog zone.
      href={slug ? `/products/${encodeURIComponent(slug)}` : undefined}
      orientation="horizontal"
      size="sm"
      titleAs="p"
      className="rounded-lg border border-grey-200 bg-card p-3 dark:border-grey-800"
      media={
        thumbnailUrl && (
          <Image src={thumbnailUrl} alt="" width={64} height={64} />
        )
      }
      mediaFallback={
        <Icon size="lg">
          <Package />
        </Icon>
      }
      title={title}
      subtitle={variant ?? undefined}
      meta={
        placedAt
          ? strings.reviews.ordered(number, formatDate(placedAt, "date"))
          : number.startsWith("#")
            ? `Order ${number}`
            : strings.orders.number(number)
      }
      aside={aside}
    />
  );
}
