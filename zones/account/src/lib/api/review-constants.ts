/** Mirrors timmbr-core `REVIEW_CONSTANTS` for UI limits and copy. */
export const REVIEW_CONSTANTS = {
  TITLE_MAX_LENGTH: 120,
  COMMENT_MAX_LENGTH: 10_000,
  MAX_IMAGES: 5,
  MAX_VIDEOS: 2,
  MAX_IMAGE_SIZE_BYTES: 5 * 1024 * 1024,
  MAX_VIDEO_SIZE_BYTES: 25 * 1024 * 1024,
} as const;

export const REVIEW_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
export const REVIEW_VIDEO_ACCEPT = "video/mp4,video/webm";
export const REVIEW_MEDIA_ACCEPT = `${REVIEW_IMAGE_ACCEPT},${REVIEW_VIDEO_ACCEPT}`;

export const REVIEW_IMAGE_MIMES = REVIEW_IMAGE_ACCEPT.split(",");
export const REVIEW_VIDEO_MIMES = REVIEW_VIDEO_ACCEPT.split(",");
