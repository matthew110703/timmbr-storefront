/**
 * CMS Page & Dynamic Section API Types
 */

export interface PageSectionCTA {
  path: string;
  label: string;
}

export interface BaseSectionData {
  type: string;
  show?: boolean;
  title?: string;
  sortOrder?: number;
  [key: string]: unknown;
}

export interface HeroSectionData extends BaseSectionData {
  type: "hero";
  title?: string;
  eyebrow?: string;
  description?: string;
  bannerUrl?: string;
  show?: boolean;
  sortOrder?: number;
  cta?: {
    primary?: PageSectionCTA;
    secondary?: PageSectionCTA;
  };
}

export interface PerkItem {
  label: string;
  iconUrl?: string;
  iconName?: string;
}

export interface DiscountOffer {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  symbol?: string;
  currency?: string;
}

export interface PerksAndOffersSectionData extends BaseSectionData {
  type: "perks-and-offers";
  title?: string;
  show?: boolean;
  sortOrder?: number;
  perks?: PerkItem[];
  discount?: DiscountOffer;
}

export interface AuthBannerSectionData extends BaseSectionData {
  type: "auth-banner";
  title?: string;
  subtitle?: string;
  promoBadge?: string;
  termsNotice?: string;
  imageUrl?: string;
  iconUrl?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  status?: string;
  description?: string | null;
  logoUrl?: string | null;
  parentId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

/** A node of core's `GET /categories/tree` (active categories, sorted by name). */
export interface CategoryTreeItem {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  parentId?: string | null;
  children?: CategoryTreeItem[];
}

export interface QueryConfig {
  source: string;
  limit?: string | number;
  page?: string | number;
  categoryIds?: string;
  productIds?: string;
  [key: string]: unknown;
}

export interface ExploreCategorySectionData extends BaseSectionData {
  type: "explore-category";
  title?: string;
  show?: boolean;
  sortOrder?: number;
  isDynamic?: boolean | string;
  queryConfig?: QueryConfig;
  categories?: CategoryItem[];
}

export interface ProductCoverImage {
  id?: string;
  url: string;
  altText?: string | null;
}

export interface ProductItem {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  shortDescription?: string | null;
  status?: string;
  hsnCode?: string | null;
  gstRate?: number;
  brandId?: string | null;
  categoryId?: string | null;
  price: number;
  compareAtPrice?: number | null;
  currency?: string;
  hasMultipleVariants?: boolean;
  coverImage?: ProductCoverImage | null;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface FeaturedBanner {
  title: string;
  imageUrl: string;
  cta?: {
    primary?: PageSectionCTA;
    secondary?: PageSectionCTA;
  };
  [key: string]: unknown;
}

export interface TrendingSectionData extends BaseSectionData {
  type: "trending";
  title?: string;
  show?: boolean;
  sortOrder?: number;
  description?: string;
  isDynamic?: boolean | string;
  queryConfig?: QueryConfig;
  featuredBanners?: FeaturedBanner[];
  products?: ProductItem[];
}

export interface ConsultationSectionData extends BaseSectionData {
  type: "consultation";
  title?: string;
  show?: boolean;
  sortOrder?: number;
  eyebrow?: string;
  description?: string;
  bannerUrl?: string;
  cta?: {
    primary?: PageSectionCTA;
    secondary?: PageSectionCTA;
  };
}

export interface SaleBannerItem {
  title: string;
  subtitle: string;
  href?: string;
}

export interface SaleBannerAppearance {
  /** CSS color for item titles. Default: #fbf8f3 */
  titleColor?: string;
  /** CSS color for item subtitles. Default: rgba(247,241,230,0.8) */
  subtitleColor?: string;
  /** CTA label color. Default: #fbf8f3 */
  ctaColor?: string;
  /** CTA border color. Default: rgba(247,241,230,0.3) */
  ctaBorderColor?: string;
  /** Vertical divider color. Default: rgba(247,241,230,0.35) */
  dividerColor?: string;
  /** Optional extra classes on the root strip */
  className?: string;
}

export interface SaleBannerSectionData extends BaseSectionData {
  type: "sale-banner";
  show?: boolean;
  backgroundUrl?: string;
  appearance?: SaleBannerAppearance;
  items?: SaleBannerItem[];
  cta?: PageSectionCTA;
}

export interface LegalSubsection {
  id: string;
  heading: string;
  paragraphs?: string[];
  items?: string[];
  trailingParagraphs?: string[];
}

export interface LegalSectionBlock {
  id: string;
  heading: string;
  paragraphs?: string[];
  items?: string[];
  trailingParagraphs?: string[];
  subsections?: LegalSubsection[];
}

export interface LegalContentSectionData extends BaseSectionData {
  type: "legal-content";
  effectiveDate?: string;
  lastUpdated?: string;
  intro?: string;
  sections: LegalSectionBlock[];
}

/**
 * Flexible Page Section type allowing dynamic section types while providing
 * strong typing for known section models.
 */
export type PageSection =
  | HeroSectionData
  | PerksAndOffersSectionData
  | ExploreCategorySectionData
  | TrendingSectionData
  | ConsultationSectionData
  | SaleBannerSectionData
  | AuthBannerSectionData
  | LegalContentSectionData
  | BaseSectionData;

export interface PageResponse {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  isActive: boolean;
  sections: PageSection[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Type guard for Hero Section Data
 */
export function isHeroSection(
  section: PageSection,
): section is HeroSectionData {
  return section.type === "hero";
}

/**
 * Type guard for Perks and Offers Section Data
 */
export function isPerksAndOffersSection(
  section: PageSection,
): section is PerksAndOffersSectionData {
  return section.type === "perks-and-offers";
}

/**
 * Type guard for Explore Category Section Data
 */
export function isExploreCategorySection(
  section: PageSection,
): section is ExploreCategorySectionData {
  return section.type === "explore-category";
}

/**
 * Type guard for Trending Section Data
 */
export function isTrendingSection(
  section: PageSection,
): section is TrendingSectionData {
  return section.type === "trending";
}

/**
 * Type guard for Consultation Section Data
 */
export function isConsultationSection(
  section: PageSection,
): section is ConsultationSectionData {
  return section.type === "consultation";
}

/**
 * Type guard for Sale Banner Section Data (header chrome, not page body)
 */
export function isSaleBannerSection(
  section: PageSection,
): section is SaleBannerSectionData {
  return section.type === "sale-banner";
}

/**
 * Type guard for Auth Modal Banner Section Data
 */
export function isAuthBannerSection(
  section: PageSection,
): section is AuthBannerSectionData {
  return section.type === "auth-banner";
}

/**
 * Type guard for Legal Content Section Data
 */
export function isLegalContentSection(
  section: PageSection,
): section is LegalContentSectionData {
  return section.type === "legal-content";
}
