export type ReviewStatus = "PENDING" | "PUBLISHED" | "REJECTED" | "HIDDEN";
export type ReviewMediaKind = "IMAGE" | "VIDEO";

export interface ReviewMedia {
  id: string;
  kind: ReviewMediaKind;
  url: string;
  thumbnailUrl?: string | null;
  sortOrder: number;
}

export interface PendingRevision {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  media: ReviewMedia[];
}

export interface ReviewProductSummary {
  id: string;
  title: string;
  slug: string;
  thumbnailUrl: string | null;
}

export type ReviewModerationAction =
  | "APPROVE"
  | "REJECT"
  | "HIDE"
  | "RESTORE"
  | "APPROVE_REVISION"
  | "REJECT_REVISION";

/** Mirrors timmbr-core `ReviewResponseDto` as the owner sees it. */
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
  pendingRevision: PendingRevision | null;
  product?: ReviewProductSummary;
  lastModeration?: {
    action: ReviewModerationAction;
    reason: string | null;
    createdAt: string;
  };
  media: ReviewMedia[];
  createdAt: string;
  updatedAt: string;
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
