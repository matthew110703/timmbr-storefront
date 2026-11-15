import { LinkButton, PageHeader, Stack } from "@timmbr/ui";
import { ArrowLeft } from "@timmbr/icons";
import {
  ReviewComposer,
  ReviewProductHeader,
  ReviewStatusBadge,
  ReviewStatusNote,
} from "@/components/Review";
import { getReview } from "@/lib/api/account";
import { publicAccountReviewPath } from "@/lib/review-return-to";
import { strings } from "@/app/strings";

export const metadata = {
  title: `${strings.reviews.editTitle} | timmbr`,
};

interface ReviewEditPageProps {
  params: Promise<{ reviewId: string }>;
  searchParams: Promise<{ returnTo?: string }>;
}

export default async function ReviewEditPage({
  params,
  searchParams,
}: ReviewEditPageProps) {
  const { reviewId } = await params;
  const { returnTo: inboundReturnTo } = await searchParams;
  const review = await getReview(
    reviewId,
    publicAccountReviewPath(
      inboundReturnTo
        ? `/reviews/${reviewId}?${new URLSearchParams({ returnTo: inboundReturnTo })}`
        : `/reviews/${reviewId}`,
    ),
  );

  return (
    <Stack gap={6}>
      <LinkButton
        href="/reviews"
        variant="ghost"
        size="sm"
        className="w-fit -ml-2"
        leftIcon={<ArrowLeft className="size-4" aria-hidden />}
      >
        {strings.reviews.backToReviews}
      </LinkButton>
      <PageHeader as="h2" title={strings.reviews.editTitle} />
      <ReviewProductHeader
        title={review.product?.title ?? strings.reviews.title}
        slug={review.product?.slug}
        thumbnailUrl={review.product?.thumbnailUrl}
        orderId={review.orderId}
        aside={<ReviewStatusBadge status={review.status} />}
      />
      <ReviewStatusNote review={review} />
      <ReviewComposer
        orderId={review.orderId}
        productId={review.productId}
        existing={review}
        returnTo={inboundReturnTo}
      />
    </Stack>
  );
}
