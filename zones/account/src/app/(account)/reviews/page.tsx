import Image from "next/image";
import Link from "next/link";
import {
  EmptyState,
  Icon,
  LinkButton,
  MediaCard,
  PageHeader,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  PaginationSummary,
  Rating,
  Stack,
  Text,
} from "@timmbr/ui";
import { MessageSquareText, Package } from "@timmbr/icons";
import { formatDate } from "@timmbr/utils";
import { ReviewStatusBadge, reviewStatusNote } from "@/components/Review";
import { listReviews } from "@/lib/api/account";
import { strings } from "@/app/strings";

const copy = strings.reviews;

export const metadata = {
  title: `${copy.title} | timmbr`,
};

const pageHref = (page: number) =>
  page > 1 ? `/reviews?page=${page}` : "/reviews";

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = Math.max(
    1,
    Number.parseInt((await searchParams).page ?? "1", 10) || 1,
  );
  const { data: reviews, meta } = await listReviews(page);

  return (
    <Stack gap={6}>
      <PageHeader as="h2" title={copy.title} description={copy.description} />
      {reviews.length === 0 ? (
        <EmptyState
          variant="bordered"
          fullWidth
          icon={
            <Icon size="xl">
              <MessageSquareText />
            </Icon>
          }
          title={copy.empty.title}
          description={copy.empty.body}
          action={
            <LinkButton href="/orders" variant="primary">
              {copy.empty.action}
            </LinkButton>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {reviews.map((review) => {
            const note = reviewStatusNote(review);
            return (
              <MediaCard
                key={review.id}
                as="li"
                href={`/reviews/${review.id}`}
                linkComponent={Link}
                orientation="horizontal"
                size="sm"
                titleAs="p"
                className="rounded-lg border border-grey-200 p-3 dark:border-grey-800"
                media={
                  review.product?.thumbnailUrl && (
                    <Image
                      src={review.product.thumbnailUrl}
                      alt=""
                      width={72}
                      height={72}
                    />
                  )
                }
                mediaFallback={
                  <Icon size="lg">
                    <Package />
                  </Icon>
                }
                title={review.product?.title ?? review.title ?? copy.title}
                subtitle={
                  <span className="flex flex-wrap items-center gap-2">
                    <Rating
                      value={review.rating}
                      display="stars"
                      label={copy.ratingOf(review.rating)}
                    />
                    {review.title && (
                      <span className="truncate text-foreground">
                        {review.title}
                      </span>
                    )}
                  </span>
                }
                meta={
                  <span className="flex flex-col gap-0.5">
                    <span>{formatDate(review.createdAt, "date")}</span>
                    {note && review.status !== "PUBLISHED" && (
                      <Text
                        as="span"
                        className="text-body-3 text-muted-foreground"
                      >
                        {note.reason
                          ? copy.statusNote.reason(note.reason)
                          : note.title}
                      </Text>
                    )}
                  </span>
                }
                aside={
                  <ReviewStatusBadge
                    status={review.pendingRevision ? "PENDING" : review.status}
                  />
                }
              />
            );
          })}
        </ul>
      )}
      {meta.totalPages > 1 && (
        <Pagination aria-label={copy.paginationLabel}>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={meta.hasPrevPage ? pageHref(meta.page - 1) : undefined}
                linkComponent={Link}
                label={strings.orders.pagination.previous}
                disabled={!meta.hasPrevPage}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationSummary>
                {strings.orders.pagination.page(meta.page, meta.totalPages)}
              </PaginationSummary>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href={meta.hasNextPage ? pageHref(meta.page + 1) : undefined}
                linkComponent={Link}
                label={strings.orders.pagination.next}
                disabled={!meta.hasNextPage}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </Stack>
  );
}
