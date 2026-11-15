import { api } from "./client";
import type {
  PaginatedReviews,
  ProductReviewSummary,
  Review,
  ReviewEligibility,
} from "./review-types";

export function getProductReviewSummary(
  productId: string,
): Promise<ProductReviewSummary> {
  return api.get<ProductReviewSummary>(
    `/products/${encodeURIComponent(productId)}/reviews/summary`,
    { skipAuth: true, cache: "no-store" },
  );
}

export async function getProductReviews(
  productId: string,
  query: {
    page?: number;
    limit?: number;
    sortBy?: string;
    rating?: number;
    hasImages?: boolean;
    hasVideos?: boolean;
  },
  accessToken?: string | null,
): Promise<PaginatedReviews> {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.sortBy) params.set("sortBy", query.sortBy);
  if (query.rating !== undefined) params.set("rating", String(query.rating));
  if (query.hasImages) params.set("hasImages", "true");
  if (query.hasVideos) params.set("hasVideos", "true");
  const qs = params.toString();
  return api.getPaginated<Review>(
    `/products/${encodeURIComponent(productId)}/reviews${qs ? `?${qs}` : ""}`,
    {
      skipAuth: !accessToken,
      cache: "no-store",
      ...(accessToken
        ? { headers: { Authorization: `Bearer ${accessToken}` } }
        : {}),
    },
  );
}

export async function getProductReviewEligibility(
  productId: string,
  accessToken: string,
): Promise<ReviewEligibility | null> {
  try {
    return await api.get<ReviewEligibility>(
      `/reviews/eligibility?${new URLSearchParams({ productId })}`,
      {
        token: accessToken,
        cache: "no-store",
      },
    );
  } catch {
    return null;
  }
}
