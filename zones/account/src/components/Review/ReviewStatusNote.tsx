import { Alert, AlertDescription, AlertTitle } from "@timmbr/ui";
import type { Review } from "@/lib/api/review-types";
import { strings } from "@/app/strings";

const copy = strings.reviews;

type Note = {
  variant: "info" | "warning" | "destructive" | "default";
  title: string;
  body: string;
  reason?: string | null;
};

/** What the author needs to know about where their review stands, if anything. */
export function reviewStatusNote(review: Review): Note | null {
  const moderation = review.lastModeration;
  if (review.status === "PENDING")
    return { variant: "warning", ...copy.statusNote.PENDING };
  if (review.status === "REJECTED")
    return {
      variant: "destructive",
      ...copy.statusNote.REJECTED,
      reason: moderation?.action === "REJECT" ? moderation.reason : null,
    };
  if (review.status === "HIDDEN")
    return {
      variant: "default",
      ...copy.statusNote.HIDDEN,
      reason: moderation?.action === "HIDE" ? moderation.reason : null,
    };
  if (review.pendingRevision)
    return {
      variant: "info",
      title: copy.status.PENDING,
      body: copy.pendingRevision,
    };
  if (moderation?.action === "REJECT_REVISION")
    return {
      variant: "warning",
      ...copy.statusNote.revisionRejected,
      reason: moderation.reason,
    };
  return null;
}

export function ReviewStatusNote({ review }: { review: Review }) {
  const note = reviewStatusNote(review);
  if (!note) return null;
  return (
    <Alert variant={note.variant}>
      <AlertTitle>{note.title}</AlertTitle>
      <AlertDescription>
        {note.body}
        {note.reason && (
          <span className="mt-1 block font-medium">
            {copy.statusNote.reason(note.reason)}
          </span>
        )}
      </AlertDescription>
    </Alert>
  );
}
