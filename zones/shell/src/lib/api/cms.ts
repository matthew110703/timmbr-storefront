import { api } from "./client";
import type { PageResponse, SaleBannerSectionData } from "./types";
import { isSaleBannerSection } from "./types";
import { safeApiCall, type RequestOptions } from "@timmbr/utils";

/**
 * Fetches page content and CMS sections by slug with ISR caching and safe error fallback.
 *
 * @param slug - The page slug (e.g. "landing-page", "about", "craftsmanship")
 * @param options - Optional Next.js request/caching overrides
 * @returns The page response object or null if unavailable
 */
export async function getPageBySlug(
  slug: string,
  options?: RequestOptions,
): Promise<PageResponse | null> {
  return safeApiCall(
    () =>
      api.get<PageResponse>(`/pages/${slug}`, {
        next: {
          revalidate: 60,
          tags: ["page", `page-${slug}`],
        },
        ...options,
      }),
    null,
    `[CMS:getPageBySlug("${slug}")]`,
  );
}

/**
 * Extracts the optional sale-banner section from the landing-page CMS.
 * Returns null when missing, hidden, or empty (no items and no CTA).
 */
export async function getLandingSaleBanner(
  options?: RequestOptions,
): Promise<SaleBannerSectionData | null> {
  const page = await getPageBySlug("landing-page", options);
  const section = page?.sections?.find(isSaleBannerSection);
  if (!section || section.show === false) return null;

  const hasItems = Array.isArray(section.items) && section.items.length > 0;
  const hasCta = Boolean(section.cta?.label && section.cta?.path);
  if (!hasItems && !hasCta) return null;

  return section;
}
