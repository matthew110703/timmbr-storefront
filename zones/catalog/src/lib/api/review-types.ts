import type { PaginationMeta } from "@timmbr/utils";

export type ReviewStatus = "PENDING" | "PUBLISHED" | "REJECTED" | "HIDDEN";

export type ReviewMediaKind = "IMAGE" | "VIDEO";

export interface ReviewMedia {
  id: string;
  kind: ReviewMediaKind;
  url: string;
  thumbnailUrl?: string | null;
  sortOrder: number;
}

export interface Review {
  id: string;
  productId: string;
  orderId: string;
  userId?: string;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string | null;
  status: ReviewStatus;
  helpfulCount: number;
  verifiedPurchase: boolean;
  votedByViewer?: boolean;
  pendingRevision: null;
  media: ReviewMedia[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductReviewSummary {
  ratingAvg: number | null;
  ratingCount: number;
  rating1Count: number;
  rating2Count: number;
  rating3Count: number;
  rating4Count: number;
  rating5Count: number;
}

export interface PaginatedReviews {
  data: Review[];
  meta: PaginationMeta;
}

export interface ReviewEligibility {
  eligible: boolean;
  productId: string;
  orderId?: string;
  existingReviewId?: string | null;
  orders?: {
    orderId: string;
    placedAt: string;
    existingReviewId: string | null;
  }[];
}
