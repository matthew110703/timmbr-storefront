/**
 * Category menu helpers for the storefront — implemented in `@timmbr/cms`.
 * Re-exported here so zone code and tests keep stable `@/lib/category-nav` paths.
 */
export {
  NAV_ROOT_LIMIT,
  NAV_LINKS_PER_GROUP,
  categoryHref,
  toNavTree,
  toMenuGroups,
  toMenuTiles,
  toCategoryMenus,
  toFooterLinks,
} from "@timmbr/cms";
export type { CategoryNavNode, CategoryNavCopy } from "@timmbr/cms";
