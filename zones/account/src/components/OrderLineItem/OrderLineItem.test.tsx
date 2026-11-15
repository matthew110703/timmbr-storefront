import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrderLineItem } from "./OrderLineItem";
import type { OrderItem } from "@/lib/api/types";
import { strings } from "@/app/strings";

const item = (
  productSlug: string | null,
  productId: string | null = "p",
): OrderItem => ({
  id: "i1",
  productId,
  variantId: "v",
  name: "Oak chair",
  sku: "SKU-1",
  quantity: 1,
  unitPrice: 1000,
  totalPrice: 1000,
  thumbnail: null,
  productSlug,
});

describe("OrderLineItem", () => {
  it.each([null, "", "  "])("renders no link for %j", (productSlug) => {
    render(<OrderLineItem item={item(productSlug)} currency="INR" />);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("links a live slug to the catalog product", () => {
    render(<OrderLineItem item={item("oak-chair")} currency="INR" />);
    expect(screen.getByRole("link", { name: "Oak chair" })).toHaveAttribute(
      "href",
      "/products/oak-chair",
    );
  });

  it("shows a write-review CTA for delivered lines", () => {
    render(
      <OrderLineItem
        item={item("oak-chair", "prod-1")}
        currency="INR"
        orderId="ord-1"
        showReviewLink
      />,
    );
    expect(
      screen.getByRole("link", { name: strings.reviews.writeForOrder }),
    ).toHaveAttribute(
      "href",
      "/account/reviews/new?orderId=ord-1&productId=prod-1&returnTo=%2Faccount%2Forders%2Ford-1",
    );
  });

  it("links to the existing review instead of writing a second one", () => {
    render(
      <OrderLineItem
        item={item("oak-chair", "prod-1")}
        currency="INR"
        orderId="ord-1"
        showReviewLink
        reviewId="rev-9"
      />,
    );
    expect(
      screen.getByRole("link", { name: strings.reviews.editReview }),
    ).toHaveAttribute(
      "href",
      "/account/reviews/rev-9?returnTo=%2Faccount%2Forders%2Ford-1",
    );
    expect(
      screen.queryByRole("link", { name: strings.reviews.writeForOrder }),
    ).toBeNull();
  });

  it("hides the write-review CTA without a product id", () => {
    render(
      <OrderLineItem
        item={item("oak-chair", null)}
        currency="INR"
        orderId="ord-1"
        showReviewLink
      />,
    );
    expect(
      screen.queryByRole("link", { name: strings.reviews.writeForOrder }),
    ).toBeNull();
  });
});
