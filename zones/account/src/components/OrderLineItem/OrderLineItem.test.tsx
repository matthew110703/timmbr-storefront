import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrderLineItem } from "./OrderLineItem";
import type { OrderItem } from "@/lib/api/types";

const item = (productSlug: string | null): OrderItem => ({
  id: "i1",
  productId: "p",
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
});
