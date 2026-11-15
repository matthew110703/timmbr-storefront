"use client";

import * as React from "react";
import {
  Avatar,
  Badge,
  Button,
  Rating,
  RichTextContent,
  Text,
} from "@timmbr/ui";
import { ShieldCheck, ThumbsUp } from "@timmbr/icons";
import { formatDate } from "@timmbr/utils";
import { strings } from "@/app/products/[slug]/strings";
import type { Review } from "@/lib/api/review-types";
import { ReviewMedia } from "./ReviewMedia";

const copy = strings.reviews;

/** Comment height (px) above which the card collapses it behind "Read more". */
const CLAMP_HEIGHT = 144;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function ReviewCard({
  review,
  onHelpful,
  voting,
}: {
  review: Review;
  onHelpful: (review: Review) => void;
  voting: boolean;
}) {
  const headingId = `review-${review.id}-title`;
  const commentRef = React.useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = React.useState(false);
  const [overflows, setOverflows] = React.useState(false);
  // Public lists omit userId except on the viewer's own review.
  const isOwn = review.userId !== undefined;

  React.useLayoutEffect(() => {
    const el = commentRef.current;
    if (el) setOverflows(el.scrollHeight > CLAMP_HEIGHT + 8);
  }, [review.comment]);

  return (
    <article
      aria-labelledby={review.title ? headingId : undefined}
      className="flex flex-col gap-3 py-6 first:pt-0"
    >
      <div className="flex items-center gap-3">
        <Avatar initials={initials(review.authorName)} size="sm" aria-hidden />
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <Text as="span" className="font-semibold text-foreground">
            {review.authorName}
          </Text>
          {review.verifiedPurchase && (
            <Badge
              variant="subtle"
              size="sm"
              leftIcon={
                <ShieldCheck className="size-3.5 text-success" aria-hidden />
              }
            >
              {copy.verifiedPurchase}
            </Badge>
          )}
          {isOwn && (
            <Badge variant="outline" size="sm">
              {copy.yourReview}
            </Badge>
          )}
        </div>
        <time
          dateTime={review.createdAt}
          className="shrink-0 text-body-3 text-muted-foreground"
        >
          {formatDate(review.createdAt, "date")}
        </time>
      </div>

      <Rating value={review.rating} display="stars" size="md" />

      {review.title && (
        <h3
          id={headingId}
          className="text-body-1 font-semibold text-foreground"
        >
          {review.title}
        </h3>
      )}

      {review.comment && (
        <div className="flex flex-col items-start gap-1">
          <div
            ref={commentRef}
            className="relative overflow-hidden"
            style={
              !expanded && overflows ? { maxHeight: CLAMP_HEIGHT } : undefined
            }
          >
            <RichTextContent
              content={review.comment}
              className="text-body-2 text-grey-800 dark:text-grey-200"
            />
            {!expanded && overflows && (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background to-transparent" />
            )}
          </div>
          {overflows && (
            <Button
              type="button"
              variant="link"
              size="sm"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? copy.readLess : copy.readMore}
            </Button>
          )}
        </div>
      )}

      <ReviewMedia media={review.media} authorName={review.authorName} />

      {!isOwn && (
        <div className="flex items-center gap-2 pt-1 text-body-3 text-muted-foreground">
          <span aria-hidden>{copy.helpfulPrompt}</span>
          <Button
            type="button"
            variant={review.votedByViewer ? "secondary" : "outline"}
            size="sm"
            disabled={voting}
            leftIcon={
              <ThumbsUp
                className={
                  review.votedByViewer ? "size-4 fill-current" : "size-4"
                }
                aria-hidden
              />
            }
            aria-pressed={review.votedByViewer ?? false}
            aria-label={copy.helpfulLabel(
              review.helpfulCount,
              review.votedByViewer ?? false,
            )}
            onClick={() => onHelpful(review)}
          >
            {copy.helpful(review.helpfulCount)}
          </Button>
        </div>
      )}
    </article>
  );
}
