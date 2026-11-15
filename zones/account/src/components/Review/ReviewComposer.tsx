"use client";

import * as React from "react";
import { safeReturnTo } from "@timmbr/auth/contract";
import {
  Button,
  ConfirmDialog,
  EmptyState,
  FormActions,
  ImageUpload,
  type ImageUploadItem,
  Input,
  LinkButton,
  RatingInput,
  RichTextEditor,
  Text,
  toast,
} from "@timmbr/ui";
import { CheckCircle, Trash2 } from "@timmbr/icons";
import { reviewApi } from "@/lib/api/review-browser";
import {
  REVIEW_CONSTANTS,
  REVIEW_IMAGE_MIMES,
  REVIEW_MEDIA_ACCEPT,
  REVIEW_VIDEO_MIMES,
} from "@/lib/api/review-constants";
import type { Review, ReviewMedia } from "@/lib/api/review-types";
import { strings } from "@/app/strings";

const copy = strings.reviews;
const MB = 1024 * 1024;
const MAX_IMAGE_MB = REVIEW_CONSTANTS.MAX_IMAGE_SIZE_BYTES / MB;
const MAX_VIDEO_MB = REVIEW_CONSTANTS.MAX_VIDEO_SIZE_BYTES / MB;

type MediaKind = "IMAGE" | "VIDEO";

interface PendingFile {
  id: string;
  file: File;
  kind: MediaKind;
  previewUrl: string;
}

interface ReviewComposerProps {
  orderId: string;
  productId: string;
  existing?: Review | null;
  /** Public path to go back to (PDP, order page); defaults to My reviews. */
  returnTo?: string;
}

function kindOf(file: File): MediaKind | null {
  if (REVIEW_IMAGE_MIMES.includes(file.type)) return "IMAGE";
  if (REVIEW_VIDEO_MIMES.includes(file.type)) return "VIDEO";
  return null;
}

/** Editor HTML with no visible text (e.g. "<p></p>") counts as no comment. */
function isBlankHtml(html: string) {
  return (
    html
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim() === ""
  );
}

/** Validates new picks against what is already attached, per kind. */
function checkPicks(
  picks: File[],
  current: { images: number; videos: number },
): { accepted: PendingFile[]; error: string | null } {
  const counts = { ...current };
  const accepted: PendingFile[] = [];
  for (const file of picks) {
    const kind = kindOf(file);
    if (!kind) return { accepted, error: copy.limits.unsupported };
    if (kind === "IMAGE") {
      if (file.size > REVIEW_CONSTANTS.MAX_IMAGE_SIZE_BYTES)
        return { accepted, error: copy.limits.imageTooLarge(MAX_IMAGE_MB) };
      if (++counts.images > REVIEW_CONSTANTS.MAX_IMAGES)
        return {
          accepted,
          error: copy.limits.tooManyImages(REVIEW_CONSTANTS.MAX_IMAGES),
        };
    } else {
      if (file.size > REVIEW_CONSTANTS.MAX_VIDEO_SIZE_BYTES)
        return { accepted, error: copy.limits.videoTooLarge(MAX_VIDEO_MB) };
      if (++counts.videos > REVIEW_CONSTANTS.MAX_VIDEOS)
        return {
          accepted,
          error: copy.limits.tooManyVideos(REVIEW_CONSTANTS.MAX_VIDEOS),
        };
    }
    accepted.push({
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
      file,
      kind,
      previewUrl: URL.createObjectURL(file),
    });
  }
  return { accepted, error: null };
}

function savedMessage(review: Review) {
  if (review.pendingRevision) return copy.saved.revision;
  return copy.saved[review.status];
}

/**
 * Write or edit a review. Media is reconciled on save against wherever the
 * content now lives (the pending revision when the edit is held for
 * moderation, otherwise the live review): removed items are deleted, new
 * files uploaded. Text is saved first, so a media failure never loses it.
 */
export function ReviewComposer({
  orderId,
  productId,
  existing,
  returnTo,
}: ReviewComposerProps) {
  const revision = existing?.pendingRevision;
  const initialMedia = revision?.media ?? existing?.media ?? [];
  const backHref = safeReturnTo(returnTo ?? "", "/account/reviews");

  const [rating, setRating] = React.useState(
    revision?.rating ?? existing?.rating ?? 0,
  );
  const [title, setTitle] = React.useState(
    revision?.title ?? existing?.title ?? "",
  );
  const [comment, setComment] = React.useState(
    revision?.comment ?? existing?.comment ?? "",
  );
  const [kept, setKept] = React.useState<ReviewMedia[]>(initialMedia);
  const [picked, setPicked] = React.useState<PendingFile[]>([]);
  const [ratingError, setRatingError] = React.useState(false);
  const [mediaError, setMediaError] = React.useState<string | null>(null);
  const [phase, setPhase] = React.useState<"idle" | "saving" | "uploading">(
    "idle",
  );
  const [saved, setSaved] = React.useState<Review | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  // Free the preview blobs of files still pending when the form unmounts.
  const pickedRef = React.useRef(picked);
  React.useEffect(() => {
    pickedRef.current = picked;
  }, [picked]);
  React.useEffect(
    () => () =>
      pickedRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl)),
    [],
  );

  const counts = {
    images:
      kept.filter((m) => m.kind === "IMAGE").length +
      picked.filter((p) => p.kind === "IMAGE").length,
    videos:
      kept.filter((m) => m.kind === "VIDEO").length +
      picked.filter((p) => p.kind === "VIDEO").length,
  };

  const uploadItems: ImageUploadItem[] = [
    ...kept.map((m) => ({
      id: `media:${m.id}`,
      url: m.thumbnailUrl ?? m.url,
      type: m.kind === "VIDEO" ? "video" : "image",
    })),
    ...picked.map((p) => ({
      id: `file:${p.id}`,
      url: p.previewUrl,
      name: p.file.name,
      size: p.file.size,
      type: p.kind === "VIDEO" ? "video" : "image",
    })),
  ];

  const onPick = (files: File[] | File | null) => {
    const list = Array.isArray(files) ? files : files ? [files] : [];
    const { accepted, error } = checkPicks(list, counts);
    setMediaError(error);
    if (accepted.length) setPicked((prev) => [...prev, ...accepted]);
  };

  const onRemoveItem = (_index?: number, item?: ImageUploadItem | string) => {
    const id = typeof item === "string" ? item : item?.id;
    if (!id) return;
    setMediaError(null);
    if (id.startsWith("media:")) {
      const mediaId = id.slice("media:".length);
      setKept((prev) => prev.filter((m) => m.id !== mediaId));
    } else {
      const fileId = id.slice("file:".length);
      const removed = picked.find((p) => p.id === fileId);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      setPicked((prev) => prev.filter((p) => p.id !== fileId));
    }
  };

  /** Brings the saved review's media in line with what the form shows. */
  const syncMedia = async (review: Review) => {
    const revisionId = review.pendingRevision?.id ?? null;
    const target = review.pendingRevision?.media ?? review.media;
    const keptUrls = new Set(kept.map((m) => m.url));
    const removed = target.filter((m) => !keptUrls.has(m.url));
    for (const media of removed)
      await reviewApi.deleteMedia(review.id, media.id);

    if (picked.length === 0) return;
    setPhase("uploading");
    const presign = await reviewApi.presign(
      review.id,
      picked.map((p) => ({
        fileName: p.file.name,
        mimeType: p.file.type,
        sizeBytes: p.file.size,
      })),
    );
    await Promise.all(
      presign.files.map((slot, i) =>
        fetch(slot.uploadUrl, {
          method: "PUT",
          body: picked[i]!.file,
          headers: { "Content-Type": picked[i]!.file.type },
        }).then((res) => {
          if (!res.ok) throw new Error(`upload ${res.status}`);
        }),
      ),
    );
    const base = target.length - removed.length;
    await reviewApi.registerMedia(
      review.id,
      presign.files.map((slot, i) => ({
        storageKey: slot.key,
        kind: picked[i]!.kind,
        mimeType: picked[i]!.file.type,
        sizeBytes: picked[i]!.file.size,
        sortOrder: base + i,
        revisionId,
      })),
    );
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rating < 1) {
      setRatingError(true);
      // The group itself is not focusable; its tab stop is the active star.
      document
        .querySelector<HTMLElement>('#review-rating [role=radio][tabindex="0"]')
        ?.focus();
      return;
    }

    setPhase("saving");
    const body = {
      rating,
      title: title.trim() || null,
      comment: isBlankHtml(comment) ? null : comment,
    };
    let review: Review;
    try {
      review = existing
        ? await reviewApi.update(existing.id, body)
        : await reviewApi.create({
            orderId,
            productId,
            rating: body.rating,
            title: body.title ?? undefined,
            comment: body.comment ?? undefined,
          });
    } catch {
      toast.error(copy.errors.save);
      setPhase("idle");
      return;
    }

    try {
      await syncMedia(review);
    } catch {
      toast.error(copy.errors.media);
    }
    setPhase("idle");
    setSaved(review);
  };

  const onDelete = async () => {
    if (!existing) return;
    try {
      await reviewApi.remove(existing.id);
      toast.success(copy.delete.done);
      window.location.assign(backHref);
    } catch {
      toast.error(copy.delete.failed);
    }
  };

  if (saved) {
    return (
      <EmptyState
        variant="subtle"
        fullWidth
        icon={<CheckCircle className="size-10 text-success" aria-hidden />}
        title={savedMessage(saved)}
        titleAs="h3"
        titleFont="sans"
        role="status"
        action={
          // Return paths live in other zones (PDP) or at the site root: a full page load.
          <LinkButton href={backHref} crossZone>
            {backHref.startsWith("/products")
              ? copy.viewProduct
              : copy.backToReviews}
          </LinkButton>
        }
        secondaryAction={
          backHref.startsWith("/products") ? (
            <LinkButton href="/account/reviews" crossZone variant="outline">
              {copy.backToReviews}
            </LinkButton>
          ) : undefined
        }
      />
    );
  }

  const busy = phase !== "idle";

  return (
    <form className="flex flex-col gap-8" onSubmit={onSubmit} noValidate>
      <div className="flex flex-col gap-2">
        <Text
          as="span"
          id="review-rating-label"
          className="text-body-2 font-medium"
        >
          {copy.ratingLabel}
          <span className="text-destructive" aria-hidden>
            {" "}
            *
          </span>
        </Text>
        <RatingInput
          id="review-rating"
          aria-labelledby="review-rating-label"
          aria-describedby={ratingError ? "review-rating-error" : undefined}
          aria-required
          value={rating}
          onChange={(value) => {
            setRating(value);
            setRatingError(false);
          }}
          labels={copy.ratingWords}
          invalid={ratingError}
          disabled={busy}
        />
        {ratingError && (
          <Text
            as="p"
            id="review-rating-error"
            className="text-body-3 text-destructive"
          >
            {copy.errors.ratingRequired}
          </Text>
        )}
      </div>

      <Input
        label={copy.titleLabel}
        placeholder={copy.titlePlaceholder}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={REVIEW_CONSTANTS.TITLE_MAX_LENGTH}
        helperText={copy.titleHelper(REVIEW_CONSTANTS.TITLE_MAX_LENGTH)}
        disabled={busy}
      />

      <div className="flex flex-col gap-2">
        <Text
          as="span"
          id="review-comment-label"
          className="text-body-2 font-medium"
        >
          {copy.commentLabel}
        </Text>
        <Text
          as="p"
          id="review-comment-help"
          className="text-body-3 text-muted-foreground"
        >
          {copy.commentHelper}
        </Text>
        <RichTextEditor
          aria-labelledby="review-comment-label"
          aria-describedby="review-comment-help"
          toolbarPreset="basic"
          value={comment}
          onChange={setComment}
          maxCharacters={REVIEW_CONSTANTS.COMMENT_MAX_LENGTH}
          showCharacterCount
          disabled={busy}
          editorClassName="min-h-40"
        />
      </div>

      <ImageUpload
        label={copy.mediaLabel}
        helperText={copy.mediaHelper(
          REVIEW_CONSTANTS.MAX_IMAGES,
          MAX_IMAGE_MB,
          REVIEW_CONSTANTS.MAX_VIDEOS,
          MAX_VIDEO_MB,
        )}
        error={mediaError ?? undefined}
        multiple
        mediaType="all"
        accept={REVIEW_MEDIA_ACCEPT}
        maxFiles={REVIEW_CONSTANTS.MAX_IMAGES + REVIEW_CONSTANTS.MAX_VIDEOS}
        maxSizeBytes={REVIEW_CONSTANTS.MAX_VIDEO_SIZE_BYTES}
        value={uploadItems}
        onChange={onPick}
        onRemove={onRemoveItem}
        aspectRatio="square"
        gridCols={4}
        disabled={busy}
      />

      <FormActions divider align="between">
        {existing ? (
          <Button
            type="button"
            variant="destructive-ghost"
            leftIcon={<Trash2 className="size-4" aria-hidden />}
            onClick={() => setConfirmDelete(true)}
            disabled={busy}
          >
            {copy.delete.action}
          </Button>
        ) : (
          <span />
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <LinkButton href={backHref} crossZone variant="outline">
            {copy.cancel}
          </LinkButton>
          <Button
            type="submit"
            loading={busy}
            loadingText={phase === "uploading" ? copy.uploading : copy.saving}
          >
            {existing ? copy.submitEdit : copy.submitNew}
          </Button>
        </div>
      </FormActions>

      {existing && (
        <ConfirmDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          tone="destructive"
          title={copy.delete.title}
          description={copy.delete.body}
          confirmLabel={copy.delete.confirm}
          cancelLabel={copy.delete.cancel}
          onConfirm={onDelete}
        />
      )}
    </form>
  );
}
