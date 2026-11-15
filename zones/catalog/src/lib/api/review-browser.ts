"use client";

import { createApiClient } from "@timmbr/utils";
import type { Review } from "./review-types";

const core = createApiClient({ baseUrl: "", apiPrefix: "/api/core" });
const NO_STORE = { cache: "no-store" as const, skipAuth: true };

export const reviewApi = {
  list: (
    productId: string,
    query: {
      page?: number;
      limit?: number;
      sortBy?: string;
      rating?: number;
      hasImages?: boolean;
      hasVideos?: boolean;
    },
  ) => {
    const params = new URLSearchParams();
    if (query.page) params.set("page", String(query.page));
    if (query.limit) params.set("limit", String(query.limit));
    if (query.sortBy) params.set("sortBy", query.sortBy);
    if (query.rating !== undefined) params.set("rating", String(query.rating));
    if (query.hasImages) params.set("hasImages", "true");
    if (query.hasVideos) params.set("hasVideos", "true");
    const qs = params.toString();
    return core.getPaginated<Review>(
      `/products/${encodeURIComponent(productId)}/reviews${qs ? `?${qs}` : ""}`,
      NO_STORE,
    );
  },
  addHelpful: (reviewId: string) =>
    core.post<Review>(`/reviews/${reviewId}/helpful`, undefined, NO_STORE),
  removeHelpful: (reviewId: string) =>
    core.delete<Review>(`/reviews/${reviewId}/helpful`, NO_STORE),
};
