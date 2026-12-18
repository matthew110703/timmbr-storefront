import { notFound } from "next/navigation";
import { isApiError } from "@/lib/api/client";
import { serverGet, serverGetPaginated } from "@/lib/api/server";
import type { Review, ReviewEligibility } from "@/lib/api/review-types";
import type {
  Address,
  Order,
  OrderActivity,
  OrderStatus,
  Wishlist,
} from "@/lib/api/types";

/** Server-side reads for the account pages (timmbr-core, signed-in user). */

export const ORDERS_PAGE_SIZE = 10;

export function listOrders({
  status,
  page,
}: {
  status?: OrderStatus[];
  page: number;
}) {
  return serverGetPaginated<Order>("/orders", {
    params: {
      page,
      limit: ORDERS_PAGE_SIZE,
      ...(status?.length && { status: status.join(",") }),
    },
    returnTo: "/account/orders",
  });
}

/** How many orders (optionally with these statuses) the user has; reads one row. */
export async function countOrders(status?: OrderStatus[]): Promise<number> {
  const { meta } = await serverGetPaginated<Order>("/orders", {
    params: {
      page: 1,
      limit: 1,
      ...(status?.length && { status: status.join(",") }),
    },
    returnTo: "/account",
  });
  return meta.total;
}

/** One of the user's orders; 404 when it doesn't exist or isn't theirs. */
export async function getOrder(orderId: string): Promise<Order> {
  try {
    return await serverGet<Order>(`/orders/${encodeURIComponent(orderId)}`, {
      returnTo: `/account/orders/${orderId}`,
    });
  } catch (error) {
    // Core answers 403 for someone else's order: same "not found" for privacy.
    if (isApiError(error) && [400, 403, 404].includes(error.statusCode))
      notFound();
    throw error;
  }
}

/** Customer-visible order timeline entries; empty when unavailable. */
export async function getOrderActivities(
  orderId: string,
): Promise<OrderActivity[]> {
  try {
    return await serverGet<OrderActivity[]>(
      `/orders/${encodeURIComponent(orderId)}/activities`,
      { returnTo: `/account/orders/${orderId}` },
    );
  } catch {
    return [];
  }
}

export function listAddresses() {
  return serverGet<Address[]>("/addresses", { returnTo: "/account/addresses" });
}

export function getWishlist() {
  return serverGet<Wishlist>("/wishlist", { returnTo: "/account/wishlist" });
}

export const REVIEWS_PAGE_SIZE = 10;

export function listReviews(page: number) {
  return serverGetPaginated<Review>("/reviews/me", {
    params: { page, limit: REVIEWS_PAGE_SIZE },
    returnTo: "/account/reviews",
  });
}

/** One of the user's reviews; 404 when it doesn't exist, isn't theirs, or the id is malformed. */
export async function getReview(
  reviewId: string,
  returnTo: string,
): Promise<Review> {
  try {
    return await serverGet<Review>(`/reviews/${encodeURIComponent(reviewId)}`, {
      returnTo,
    });
  } catch (error) {
    if (isApiError(error) && [400, 403, 404].includes(error.statusCode))
      notFound();
    throw error;
  }
}

/** Whether the user may review this product (for one order, or listing their delivered orders). */
export async function getReviewEligibility(
  productId: string,
  orderId: string | undefined,
  returnTo: string,
): Promise<ReviewEligibility> {
  const query = new URLSearchParams({
    productId,
    ...(orderId ? { orderId } : {}),
  });
  try {
    return await serverGet<ReviewEligibility>(`/reviews/eligibility?${query}`, {
      returnTo,
    });
  } catch (error) {
    // Malformed ids come back as 400: treat a hand-edited URL as not found.
    if (isApiError(error) && error.statusCode === 400) notFound();
    throw error;
  }
}

/** Review ids for an order's lines, keyed by product (one review per product per order). */
export async function getOrderReviewIds(
  orderId: string,
): Promise<Map<string, string>> {
  const { data } = await serverGetPaginated<Review>("/reviews/me", {
    params: { page: 1, limit: 100 },
    returnTo: `/account/orders/${orderId}`,
  });
  return new Map(
    data.filter((r) => r.orderId === orderId).map((r) => [r.productId, r.id]),
  );
}

/** How many reviews the user has written; reads one row for the total. */
export async function countReviews(): Promise<number> {
  const { meta } = await serverGetPaginated<Review>("/reviews/me", {
    params: { page: 1, limit: 1 },
    returnTo: "/account",
  });
  return meta.total;
}
