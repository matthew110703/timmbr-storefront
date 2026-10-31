import { describe, expect, it } from "vitest";
import { computeGalleryFit, GALLERY_FIT } from "./computeGalleryFit";

const { THUMB_MAX, THUMB_MIN, GAP } = GALLERY_FIT;
const aspect = 3 / 4;

describe("computeGalleryFit", () => {
  it("returns no overrides when natural stage + 175px thumbs fit", () => {
    const galleryWidth = 400;
    const idealStageH = galleryWidth * aspect;
    const budget = idealStageH + GAP + THUMB_MAX + 20;

    expect(
      computeGalleryFit({
        viewportHeight: 900,
        galleryTop: 900 - budget - 32,
        galleryWidth,
        aspectHeightRatio: aspect,
        bottomReserve: 32,
      }),
    ).toEqual({});
  });

  it("shrinks thumbs first on short landscape phone", () => {
    const galleryWidth = 358;
    const idealStageH = galleryWidth * aspect;
    const galleryTop = 120;
    const bottomReserve = GALLERY_FIT.BOTTOM_RESERVE_MOBILE;
    const viewportHeight = 390;
    const budget = viewportHeight - galleryTop - bottomReserve;

    const result = computeGalleryFit({
      viewportHeight,
      galleryTop,
      galleryWidth,
      aspectHeightRatio: aspect,
      bottomReserve,
    });

    expect(result.thumbnailSize).toBeDefined();
    expect(result.thumbnailSize!).toBeLessThanOrEqual(THUMB_MAX);
    expect(result.thumbnailSize!).toBeGreaterThanOrEqual(THUMB_MIN);
    const stageH = result.stageMaxHeight ?? idealStageH;
    expect(stageH + GAP + result.thumbnailSize!).toBeLessThanOrEqual(
      budget + 1,
    );
  });

  it("shrinks stage and thumbs on tight laptop viewport", () => {
    const galleryWidth = 580;
    const galleryTop = 140;
    const bottomReserve = GALLERY_FIT.BOTTOM_RESERVE_DESKTOP;
    const viewportHeight = 720;
    const budget = viewportHeight - galleryTop - bottomReserve;

    const result = computeGalleryFit({
      viewportHeight,
      galleryTop,
      galleryWidth,
      aspectHeightRatio: aspect,
      bottomReserve,
    });

    expect(result.thumbnailSize).toBeLessThanOrEqual(THUMB_MAX);
    expect(result.thumbnailSize).toBe(101);
    expect(result.stageMaxHeight).toBeUndefined();
    expect(580 * aspect + GAP + result.thumbnailSize!).toBeLessThanOrEqual(
      budget + 1,
    );
  });

  it("shrinks main stage when thumbs at minimum still overflow", () => {
    const galleryWidth = 620;
    const galleryTop = 160;
    const bottomReserve = GALLERY_FIT.BOTTOM_RESERVE_DESKTOP;
    const viewportHeight = 680;
    const budget = viewportHeight - galleryTop - bottomReserve;

    const result = computeGalleryFit({
      viewportHeight,
      galleryTop,
      galleryWidth,
      aspectHeightRatio: aspect,
      bottomReserve,
    });

    expect(result.stageMaxHeight).toBeDefined();
    expect(result.thumbnailSize).toBe(THUMB_MIN);
    expect(
      result.stageMaxHeight! + GAP + result.thumbnailSize!,
    ).toBeLessThanOrEqual(budget + 1);
  });

  it("never exceeds 175px thumb cap", () => {
    const result = computeGalleryFit({
      viewportHeight: 2000,
      galleryTop: 100,
      galleryWidth: 800,
      aspectHeightRatio: aspect,
      bottomReserve: 32,
    });
    if (result.thumbnailSize !== undefined) {
      expect(result.thumbnailSize).toBeLessThanOrEqual(175);
    }
  });
});
