"use client";

import * as React from "react";
import { openAuthModal, useSession } from "@timmbr/auth";
import {
  Button,
  EmptyState,
  FilterChips,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Rating,
  RatingDistribution,
  Select,
  Skeleton,
  Text,
  toast,
} from "@timmbr/ui";
import { Film, ImageIcon, MessageSquareText } from "@timmbr/icons";
import { ApiError, cn } from "@timmbr/utils";
import { reviewApi } from "@/lib/api/review-browser";
import type {
  PaginatedReviews,
  ProductReviewSummary,
  Review,
} from "@/lib/api/review-types";
import { strings } from "@/app/products/[slug]/strings";
import { WriteReviewCta } from "@/components/Product/WriteReviewCta";
import { pageWindow } from "@/components/Listing/ListingPagination";
import type { WriteReviewCtaIntent } from "@/lib/review-write-cta";
import { ReviewCard } from "./ReviewCard";

const copy = strings.reviews;
const PAGE_SIZE = 10;

type SortKey =
  "newest" | "oldest" | "highest_rating" | "lowest_rating" | "most_helpful";

interface ReviewQuery {
  page: number;
  sortBy: SortKey;
  rating: number | null;
  hasImages: boolean;
  hasVideos: boolean;
}

const INITIAL_QUERY: ReviewQuery = {
  page: 1,
  sortBy: "newest",
  rating: null,
  hasImages: false,
  hasVideos: false,
};

interface ProductReviewsSectionProps {
  productId: string;
  productSlug: string;
  writeReviewIntent: WriteReviewCtaIntent;
  summary: ProductReviewSummary;
  initial: PaginatedReviews;
}

function ReviewSkeleton() {
  return (
    <div className="flex flex-col gap-3 py-6" aria-hidden>
      <div className="flex items-center gap-3">
        <Skeleton variant="circular" width={32} height={32} />
        <Skeleton width={140} height={14} />
      </div>
      <Skeleton width={96} height={16} />
      <Skeleton variant="text" lines={3} />
    </div>
  );
}

function ReviewsSummary({
  summary,
  rating,
  onRatingChange,
  cta,
}: {
  summary: ProductReviewSummary;
  rating: number | null;
  onRatingChange: (stars: number | null) => void;
  cta: React.ReactNode;
}) {
  const rows = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: summary[
      `rating${stars}Count` as keyof ProductReviewSummary
    ] as number,
  }));
  const average = summary.ratingAvg ?? 0;

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-grey-200 bg-card p-6 dark:border-grey-800 lg:sticky lg:top-24">
      <div className="flex items-center gap-4">
        <span className="text-h2 leading-none text-foreground">
          {average.toFixed(1)}
        </span>
        <div className="flex flex-col gap-1">
          <Rating value={average} display="stars" size="md" />
          <Text as="p" className="text-body-3 text-muted-foreground">
            {copy.basedOn(summary.ratingCount)}
          </Text>
        </div>
      </div>
      <RatingDistribution
        aria-label={copy.distributionLabel}
        rows={rows}
        value={rating}
        onValueChange={onRatingChange}
        getRowLabel={(row, percent) =>
          copy.filterByStar(row.stars, row.count, percent)
        }
      />
      <div className="flex flex-col gap-3 border-t border-grey-200 pt-6 dark:border-grey-800">
        <div className="flex flex-col gap-1">
          <Text as="p" className="font-semibold text-foreground">
            {copy.shareHeading}
          </Text>
          <Text as="p" className="text-body-3 text-muted-foreground">
            {copy.shareBody}
          </Text>
        </div>
        {cta}
      </div>
    </div>
  );
}

/**
 * PDP reviews: a sticky summary whose star bars filter the list, a toolbar
 * (sort, media filters, removable chips) and numbered pages. Every query
 * change refetches; a newer request always wins over a slower older one.
 */
export function ProductReviewsSection({
  productId,
  productSlug,
  writeReviewIntent,
  summary,
  initial,
}: ProductReviewsSectionProps) {
  const { status } = useSession();
  const sectionRef = React.useRef<HTMLElement>(null);
  const [query, setQuery] = React.useState<ReviewQuery>(INITIAL_QUERY);
  const [result, setResult] = React.useState(initial);
  const [loading, setLoading] = React.useState(false);
  const [votingId, setVotingId] = React.useState<string | null>(null);
  const requestRef = React.useRef(0);
  const isFirstQuery = React.useRef(true);

  React.useEffect(() => {
    // The server already rendered the first page; don't fetch it again on mount.
    if (isFirstQuery.current) {
      isFirstQuery.current = false;
      return;
    }
    const requestId = ++requestRef.current;
    setLoading(true);
    reviewApi
      .list(productId, {
        page: query.page,
        limit: PAGE_SIZE,
        sortBy: query.sortBy,
        rating: query.rating ?? undefined,
        hasImages: query.hasImages || undefined,
        hasVideos: query.hasVideos || undefined,
      })
      .then((res) => {
        if (requestId === requestRef.current) setResult(res);
      })
      .catch(() => {
        if (requestId === requestRef.current) toast.error(copy.errors.load);
      })
      .finally(() => {
        if (requestId === requestRef.current) setLoading(false);
      });
  }, [productId, query]);

  const update = (patch: Partial<ReviewQuery>) =>
    setQuery((q) => ({ ...q, page: 1, ...patch }));

  const goToPage = (page: number) => {
    setQuery((q) => ({ ...q, page }));
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const vote = async (review: Review) => {
    setVotingId(review.id);
    try {
      const updated = review.votedByViewer
        ? await reviewApi.removeHelpful(review.id)
        : await reviewApi.addHelpful(review.id);
      setResult((r) => ({
        ...r,
        data: r.data.map((row) => (row.id === updated.id ? updated : row)),
      }));
    } catch (error) {
      const selfVote = error instanceof ApiError && error.statusCode === 400;
      toast.error(selfVote ? copy.errors.selfVote : copy.errors.helpful);
    } finally {
      setVotingId(null);
    }
  };

  const onHelpful = (review: Review) => {
    if (status === "authenticated") {
      void vote(review);
      return;
    }
    openAuthModal({ onSuccess: () => void vote(review) });
  };

  const cta = (
    <WriteReviewCta
      productId={productId}
      productSlug={productSlug}
      initialIntent={writeReviewIntent}
    />
  );

  const chips = [
    ...(query.rating
      ? [{ id: "rating", label: copy.filter.star(query.rating) }]
      : []),
    ...(query.hasImages
      ? [{ id: "images", label: copy.filter.withImages }]
      : []),
    ...(query.hasVideos
      ? [{ id: "videos", label: copy.filter.withVideos }]
      : []),
  ];
  const clearFilters = () =>
    update({ rating: null, hasImages: false, hasVideos: false });

  const { data, meta } = result;
  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <section
      ref={sectionRef}
      id="product-reviews"
      className="scroll-mt-24 flex flex-col gap-8"
      aria-labelledby="product-reviews-heading"
    >
      <h2
        id="product-reviews-heading"
        className="text-h4 text-grey-950 lg:text-h3"
      >
        {copy.heading}
      </h2>

      {summary.ratingCount === 0 ? (
        <EmptyState
          variant="subtle"
          fullWidth
          icon={
            <MessageSquareText
              className="size-8 text-muted-foreground"
              aria-hidden
            />
          }
          title={copy.empty.title}
          titleAs="h3"
          description={copy.empty.body}
          action={cta}
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:items-start lg:gap-14">
          <ReviewsSummary
            summary={summary}
            rating={query.rating}
            onRatingChange={(rating) => update({ rating })}
            cta={cta}
          />

          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Text
                as="p"
                aria-live="polite"
                className="text-body-2 text-muted-foreground"
              >
                {loading ? copy.loading : copy.showing(from, to, meta.total)}
              </Text>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={query.hasImages ? "secondary" : "outline"}
                  aria-pressed={query.hasImages}
                  leftIcon={<ImageIcon className="size-4" aria-hidden />}
                  onClick={() => update({ hasImages: !query.hasImages })}
                >
                  {copy.filter.withImages}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={query.hasVideos ? "secondary" : "outline"}
                  aria-pressed={query.hasVideos}
                  leftIcon={<Film className="size-4" aria-hidden />}
                  onClick={() => update({ hasVideos: !query.hasVideos })}
                >
                  {copy.filter.withVideos}
                </Button>
                <Select
                  aria-label={copy.sort.label}
                  options={copy.sort.options.map((o) => ({
                    value: o.value,
                    label: o.label,
                  }))}
                  value={query.sortBy}
                  onValueChange={(v) => update({ sortBy: v as SortKey })}
                  containerClassName="w-44"
                  size="sm"
                />
              </div>
            </div>

            {chips.length > 0 && (
              <div aria-label={copy.activeFilters} role="group">
                <FilterChips
                  chips={chips}
                  onRemove={(chip) =>
                    update(
                      chip.id === "rating"
                        ? { rating: null }
                        : chip.id === "images"
                          ? { hasImages: false }
                          : { hasVideos: false },
                    )
                  }
                  onClearAll={clearFilters}
                  clearAllLabel={copy.clearAll}
                  removeLabel={copy.removeFilter}
                />
              </div>
            )}

            <div
              className={cn(
                "flex flex-col divide-y divide-grey-200 border-t border-grey-200 pt-6 transition-opacity dark:divide-grey-800 dark:border-grey-800",
                loading && data.length > 0 && "opacity-50",
              )}
              aria-busy={loading}
            >
              {loading && data.length === 0 ? (
                <>
                  <ReviewSkeleton />
                  <ReviewSkeleton />
                </>
              ) : data.length === 0 ? (
                <EmptyState
                  size="sm"
                  fullWidth
                  title={copy.emptyFiltered.title}
                  titleAs="h3"
                  description={copy.emptyFiltered.body}
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                    >
                      {copy.emptyFiltered.clear}
                    </Button>
                  }
                />
              ) : (
                data.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    onHelpful={onHelpful}
                    voting={votingId === review.id}
                  />
                ))
              )}
            </div>

            {meta.totalPages > 1 && (
              <Pagination aria-label={copy.pagination.label} className="pt-2">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      label={copy.pagination.prev}
                      disabled={!meta.hasPrevPage || loading}
                      onClick={() => goToPage(meta.page - 1)}
                    />
                  </PaginationItem>
                  {pageWindow(meta.page, meta.totalPages).map((p, i) =>
                    p === null ? (
                      <PaginationItem key={`gap-${i}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ) : (
                      <PaginationItem key={p}>
                        <PaginationLink
                          isActive={p === meta.page}
                          aria-label={copy.pagination.page(p)}
                          disabled={loading}
                          onClick={() => goToPage(p)}
                        >
                          {p}
                        </PaginationLink>
                      </PaginationItem>
                    ),
                  )}
                  <PaginationItem>
                    <PaginationNext
                      label={copy.pagination.next}
                      disabled={!meta.hasNextPage || loading}
                      onClick={() => goToPage(meta.page + 1)}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/** Placeholder while the reviews stream in, sized like the loaded section. */
export function ProductReviewsSkeleton() {
  return (
    <section className="flex flex-col gap-8" aria-hidden>
      <Skeleton width={240} height={32} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-14">
        <Skeleton height={360} className="rounded-xl" />
        <div className="flex flex-col">
          <ReviewSkeleton />
          <ReviewSkeleton />
        </div>
      </div>
    </section>
  );
}
