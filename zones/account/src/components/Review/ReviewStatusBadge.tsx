import { Badge, type BadgeProps } from "@timmbr/ui";
import type { ReviewStatus } from "@/lib/api/review-types";
import { strings } from "@/app/strings";

const VARIANT: Record<ReviewStatus, BadgeProps["variant"]> = {
  PUBLISHED: "success",
  PENDING: "warning",
  REJECTED: "destructive",
  HIDDEN: "outline",
};

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <Badge variant={VARIANT[status]} size="sm">
      {strings.reviews.status[status]}
    </Badge>
  );
}
