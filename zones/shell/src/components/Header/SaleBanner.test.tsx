import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SaleBanner } from "./SaleBanner";
import type { SaleBannerSectionData } from "@/lib/api/types";

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img {...props} />
  ),
}));

const BASE_DATA: SaleBannerSectionData = {
  type: "sale-banner",
  show: true,
  items: [
    {
      title: "Designer Home Consultation",
      subtitle: "Our Designer Visits You ›",
    },
  ],
  cta: { label: "Book Now", path: "/consultation" },
};

describe("SaleBanner", () => {
  it("renders promo copy and CTA", () => {
    render(<SaleBanner data={BASE_DATA} />);
    expect(screen.getByText("Designer Home Consultation")).toBeInTheDocument();
    expect(screen.getByText("Our Designer Visits You ›")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Book Now" })).toHaveAttribute(
      "href",
      "/consultation",
    );
  });

  it("applies default light title and subtitle colors", () => {
    render(<SaleBanner data={BASE_DATA} />);
    const title = screen.getByText("Designer Home Consultation");
    expect(title).toHaveStyle({ color: "#fbf8f3" });
    expect(screen.getByText("Our Designer Visits You ›")).toHaveStyle({
      color: "rgba(247, 241, 230, 0.8)",
    });
  });

  it("applies CMS appearance color overrides", () => {
    render(
      <SaleBanner
        data={{
          ...BASE_DATA,
          appearance: {
            titleColor: "#ffffff",
            subtitleColor: "#eeeeee",
            ctaColor: "#dddddd",
            ctaBorderColor: "#cccccc",
          },
        }}
      />,
    );
    expect(screen.getByText("Designer Home Consultation")).toHaveStyle({
      color: "#ffffff",
    });
    expect(screen.getByText("Our Designer Visits You ›")).toHaveStyle({
      color: "#eeeeee",
    });
    expect(screen.getByRole("link", { name: "Book Now" })).toHaveStyle({
      color: "#dddddd",
      borderColor: "#cccccc",
    });
  });
});
