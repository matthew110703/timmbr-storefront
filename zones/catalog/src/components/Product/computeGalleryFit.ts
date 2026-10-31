export const GALLERY_FIT = {
  THUMB_MAX: 175,
  THUMB_MIN: 56,
  STAGE_MIN: 160,
  GAP: 12,
  BOTTOM_RESERVE_MOBILE: 112,
  BOTTOM_RESERVE_DESKTOP: 32,
} as const;

export interface ComputeGalleryFitInput {
  viewportHeight: number;
  galleryTop: number;
  galleryWidth: number;
  /** Height / width (e.g. 3/4 for aspect ratio "4 / 3"). */
  aspectHeightRatio: number;
  bottomReserve: number;
}

export interface GalleryFitResult {
  thumbnailSize?: number;
  stageMaxHeight?: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Sizes the main stage and bottom thumbnails so they fit in the remaining viewport height,
 * with thumbnails capped at 175px. Returns no overrides when the natural 4:3 stage + 175px
 * thumbs already fit.
 */
export function computeGalleryFit({
  viewportHeight,
  galleryTop,
  galleryWidth,
  aspectHeightRatio,
  bottomReserve,
}: ComputeGalleryFitInput): GalleryFitResult {
  const { THUMB_MAX, THUMB_MIN, STAGE_MIN, GAP } = GALLERY_FIT;

  if (galleryWidth <= 0 || viewportHeight <= 0) {
    return { thumbnailSize: THUMB_MIN, stageMaxHeight: STAGE_MIN };
  }

  const idealStageH = galleryWidth * aspectHeightRatio;
  const budget = viewportHeight - galleryTop - bottomReserve;

  if (budget <= GAP + THUMB_MIN) {
    return {
      thumbnailSize: THUMB_MIN,
      stageMaxHeight: STAGE_MIN,
    };
  }

  if (idealStageH + GAP + THUMB_MAX <= budget) {
    return {};
  }

  const thumbForIdealStage = clamp(
    budget - GAP - idealStageH,
    THUMB_MIN,
    THUMB_MAX,
  );
  if (idealStageH + GAP + thumbForIdealStage <= budget) {
    return { thumbnailSize: Math.round(thumbForIdealStage) };
  }

  const stageH = clamp(budget - GAP - THUMB_MIN, 0, idealStageH);
  const roundedStage = Math.round(Math.max(stageH, STAGE_MIN));
  if (roundedStage + GAP + THUMB_MIN > budget && stageH < STAGE_MIN) {
    return {
      thumbnailSize: THUMB_MIN,
      stageMaxHeight: Math.round(Math.max(0, budget - GAP - THUMB_MIN)),
    };
  }

  return {
    thumbnailSize: THUMB_MIN,
    stageMaxHeight: roundedStage,
  };
}
