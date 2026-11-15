"use client";

import * as React from "react";
import { openAuthModal, useSession, type SessionStatus } from "@timmbr/auth";
import { Button, LinkButton, Text } from "@timmbr/ui";
import { Pencil } from "@timmbr/icons";
import { strings } from "@/app/products/[slug]/strings";
import {
  accountEditReviewUrl,
  accountNewReviewUrl,
  type WriteReviewCtaIntent,
  pdpReviewsReturnTo,
} from "@/lib/review-write-cta";

const copy = strings.reviews;

interface WriteReviewCtaProps {
  productId: string;
  productSlug: string;
  initialIntent: WriteReviewCtaIntent;
}

/**
 * The server decides from the session cookie and eligibility; the client only
 * overrides once the session has settled (signed in or out in another tab),
 * so a signed-in shopper never sees a "Sign in" flash while it loads.
 */
function resolveIntent(
  initial: WriteReviewCtaIntent,
  status: SessionStatus,
): WriteReviewCtaIntent {
  if (status === "anonymous") return { kind: "sign_in" };
  if (status === "authenticated" && initial.kind === "sign_in")
    return { kind: "write" };
  return initial;
}

export function WriteReviewCta({
  productId,
  productSlug,
  initialIntent,
}: WriteReviewCtaProps) {
  const { status } = useSession();
  const returnTo = pdpReviewsReturnTo(productSlug);
  const newReviewUrl = accountNewReviewUrl(productId, returnTo);
  const intent = resolveIntent(initialIntent, status);

  if (intent.kind === "unavailable") {
    return (
      <Text as="p" className="text-body-3 text-muted-foreground">
        {copy.reviewAfterDelivery}
      </Text>
    );
  }

  if (intent.kind === "sign_in") {
    return (
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() =>
          openAuthModal({
            onSuccess: () => window.location.assign(newReviewUrl),
          })
        }
      >
        {copy.signInToReview}
      </Button>
    );
  }

  // The composer lives in the account zone: a full page load.
  return (
    <LinkButton
      href={
        intent.kind === "edit"
          ? accountEditReviewUrl(intent.reviewId, returnTo)
          : newReviewUrl
      }
      crossZone
      variant={intent.kind === "edit" ? "outline" : "primary"}
      className="w-full"
      leftIcon={<Pencil className="size-4" aria-hidden />}
    >
      {intent.kind === "edit" ? copy.editYourReview : copy.writeReview}
    </LinkButton>
  );
}
