"use client";

import * as React from "react";
import Image from "next/image";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@timmbr/ui";
import { ChevronLeft, ChevronRight, Play } from "@timmbr/icons";
import { cn } from "@timmbr/utils";
import { strings } from "@/app/products/[slug]/strings";
import type { ReviewMedia as ReviewMediaItem } from "@/lib/api/review-types";

const copy = strings.reviews.media;

/**
 * A review's photos and videos as thumbnails; each opens a viewer that steps
 * through the whole set (arrow keys work while it is open).
 */
export function ReviewMedia({
  media,
  authorName,
}: {
  media: ReviewMediaItem[];
  authorName: string;
}) {
  const [open, setOpen] = React.useState<number | null>(null);
  const items = [...media].sort((a, b) => a.sortOrder - b.sortOrder);
  if (items.length === 0) return null;

  const step = (delta: number) =>
    setOpen((i) =>
      i === null ? i : (i + delta + items.length) % items.length,
    );
  const current = open === null ? null : items[open];

  return (
    <>
      <ul className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={copy.open(i + 1, items.length, item.kind)}
              className="group relative block size-20 overflow-hidden rounded-md bg-grey-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:size-24"
            >
              {item.kind === "IMAGE" || item.thumbnailUrl ? (
                <Image
                  src={item.thumbnailUrl ?? item.url}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <video
                  src={item.url}
                  preload="metadata"
                  muted
                  className="size-full object-cover"
                  aria-hidden
                />
              )}
              {item.kind === "VIDEO" && (
                <span className="absolute inset-0 flex items-center justify-center bg-grey-950/30">
                  <Play className="size-6 fill-white text-white" aria-hidden />
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <Dialog
        open={open !== null}
        onOpenChange={(next) => !next && setOpen(null)}
      >
        <DialogContent
          className="max-w-3xl gap-4 p-4 sm:p-6"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
        >
          <DialogTitle className="pr-10 text-body-1">
            {copy.dialogTitle(authorName)}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {open !== null && copy.position(open + 1, items.length)}
          </DialogDescription>
          {current && (
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-md bg-grey-950">
              {current.kind === "IMAGE" ? (
                <Image
                  key={current.id}
                  src={current.url}
                  alt={copy.imageAlt(authorName, (open ?? 0) + 1)}
                  fill
                  sizes="(min-width: 768px) 720px, 100vw"
                  className="object-contain"
                />
              ) : (
                <video
                  key={current.id}
                  src={current.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-full max-w-full"
                />
              )}
            </div>
          )}
          {items.length > 1 && open !== null && (
            <div className="flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<ChevronLeft className="size-4" aria-hidden />}
                onClick={() => step(-1)}
              >
                {copy.previous}
              </Button>
              <div className="flex items-center gap-1.5" aria-hidden>
                {items.map((item, i) => (
                  <span
                    key={item.id}
                    className={cn(
                      "size-1.5 rounded-full transition-colors",
                      i === open ? "bg-foreground" : "bg-grey-300",
                    )}
                  />
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                rightIcon={<ChevronRight className="size-4" aria-hidden />}
                onClick={() => step(1)}
              >
                {copy.next}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
