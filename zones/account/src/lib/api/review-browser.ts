"use client";

import { createApiClient } from "@timmbr/utils";
import type { PaginatedResult } from "@timmbr/utils";
import type { Review, ReviewEligibility } from "./review-types";

const core = createApiClient({ baseUrl: "", apiPrefix: "/api/core" });
const NO_STORE = { cache: "no-store" as const, skipAuth: true };

export const reviewApi = {
  eligibility: (productId: string, orderId?: string) => {
    const params = new URLSearchParams({ productId });
    if (orderId) params.set("orderId", orderId);
    return core.get<ReviewEligibility>(
      `/reviews/eligibility?${params}`,
      NO_STORE,
    );
  },
  listMine: (page = 1, limit = 20) =>
    core.getPaginated<Review>(
      `/reviews/me?page=${page}&limit=${limit}`,
      NO_STORE,
    ),
  get: (reviewId: string) => core.get<Review>(`/reviews/${reviewId}`, NO_STORE),
  create: (body: {
    orderId: string;
    productId: string;
    rating: number;
    title?: string;
    comment?: string;
  }) => core.post<Review>("/reviews", body, NO_STORE),
  update: (
    reviewId: string,
    body: { rating?: number; title?: string | null; comment?: string | null },
  ) => core.patch<Review>(`/reviews/${reviewId}`, body, NO_STORE),
  presign: (
    reviewId: string,
    files: { fileName: string; mimeType: string; sizeBytes: number }[],
  ) =>
    core.post<{ files: { uploadUrl: string; key: string }[] }>(
      `/reviews/${reviewId}/media/presign`,
      { files },
      NO_STORE,
    ),
  registerMedia: (
    reviewId: string,
    media: {
      storageKey: string;
      kind: "IMAGE" | "VIDEO";
      mimeType: string;
      sizeBytes: number;
      sortOrder?: number;
      revisionId?: string | null;
    }[],
  ) =>
    core.post<{ media: Review["media"] }>(
      `/reviews/${reviewId}/media`,
      { media },
      NO_STORE,
    ),
  deleteMedia: (reviewId: string, mediaId: string) =>
    core.delete(`/reviews/${reviewId}/media/${mediaId}`, NO_STORE),
  remove: (reviewId: string) => core.delete(`/reviews/${reviewId}`, NO_STORE),
};
