import type { ReviewEligibility } from "@/lib/api/review-types";

export type WriteReviewCtaIntent =
  | { kind: "sign_in" }
  | { kind: "write" }
  | { kind: "edit"; reviewId: string }
  | { kind: "unavailable" };

export function deriveWriteReviewCtaIntent(
  eligibility: ReviewEligibility | null,
  authenticated: boolean,
): WriteReviewCtaIntent {
  if (!authenticated) {
    return { kind: "sign_in" };
  }
  if (!eligibility) {
    return { kind: "write" };
  }
  if (eligibility.existingReviewId) {
    return { kind: "edit", reviewId: eligibility.existingReviewId };
  }
  const orders = eligibility.orders ?? [];
  if (orders.length === 0) {
    return { kind: "unavailable" };
  }
  const writable = orders.some((o) => !o.existingReviewId);
  if (writable) {
    return { kind: "write" };
  }
  const existing = orders.find((o) => o.existingReviewId)?.existingReviewId;
  if (existing) {
    return { kind: "edit", reviewId: existing };
  }
  return { kind: "unavailable" };
}

export function pdpReviewsReturnTo(productSlug: string): string {
  return `/products/${productSlug}#product-reviews`;
}

export function accountNewReviewUrl(
  productId: string,
  returnTo: string,
): string {
  const params = new URLSearchParams({
    productId,
    returnTo,
  });
  return `/account/reviews/new?${params}`;
}

export function accountEditReviewUrl(
  reviewId: string,
  returnTo: string,
): string {
  const params = new URLSearchParams({ returnTo });
  return `/account/reviews/${reviewId}?${params}`;
}
