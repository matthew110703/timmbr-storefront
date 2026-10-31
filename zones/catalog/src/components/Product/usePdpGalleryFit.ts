"use client";

import * as React from "react";
import {
  useIsomorphicLayoutEffect,
  useMediaQuery,
  useWindowSize,
} from "@timmbr/hooks";
import {
  computeGalleryFit,
  GALLERY_FIT,
  type GalleryFitResult,
} from "./computeGalleryFit";

export interface UsePdpGalleryFitOptions {
  /** Height divided by width (3/4 for CSS aspect ratio "4 / 3"). */
  aspectHeightRatio: number;
}

/**
 * Keeps the PDP gallery main image + bottom thumbnails within the viewport by measuring the
 * gallery column and applying computed sizes to ProductGallery.
 */
export function usePdpGalleryFit(
  galleryRef: React.RefObject<HTMLElement | null>,
  { aspectHeightRatio }: UsePdpGalleryFitOptions,
): GalleryFitResult {
  const { height: viewportHeight } = useWindowSize();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [layout, setLayout] = React.useState({ width: 0, top: 0 });

  const measure = React.useCallback(() => {
    const el = galleryRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setLayout({ width: el.clientWidth, top: rect.top });
  }, [galleryRef]);

  useIsomorphicLayoutEffect(() => {
    measure();
  }, [measure, viewportHeight, isDesktop]);

  React.useEffect(() => {
    const el = galleryRef.current;
    if (!el) return;

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      window.addEventListener("scroll", measure, { passive: true });
      return () => {
        window.removeEventListener("resize", measure);
        window.removeEventListener("scroll", measure);
      };
    }

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("scroll", measure, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", measure);
    };
  }, [galleryRef, measure]);

  if (layout.width <= 0 || viewportHeight <= 0) {
    return {};
  }

  const bottomReserve = isDesktop
    ? GALLERY_FIT.BOTTOM_RESERVE_DESKTOP
    : GALLERY_FIT.BOTTOM_RESERVE_MOBILE;

  return computeGalleryFit({
    viewportHeight,
    galleryTop: layout.top,
    galleryWidth: layout.width,
    aspectHeightRatio,
    bottomReserve,
  });
}
