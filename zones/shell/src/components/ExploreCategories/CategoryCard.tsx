"use client";

import * as React from "react";
import Image from "next/image";
import { Card, Text } from "@timmbr/ui";
import { motion, hoverGestures, tapGestures } from "@timmbr/motion";
import type { CategoryItem } from "@/lib/api/types";
import { categoryHref as categoryHrefFor } from "@/lib/category-nav";
import { getCategoryImage } from "./ExploreCategories.helpers";

export interface CategoryCardProps {
  category: CategoryItem;
}

/**
 * Interactive Client Leaf Component for Category Card with Design System Card & Motion Gestures.
 * Portrait card per Figma bedroom-category-card (246:693): 280×395.
 */
export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const imageUrl = getCategoryImage(category);
  const categoryHref = categoryHrefFor(category.slug);

  return (
    <Card
      asChild
      variant="interactive"
      padding="none"
      className="group relative size-full rounded-[3px] overflow-hidden bg-bg-2 border border-border-warm/60 shadow-xs hover:border-brand-950/40 hover:shadow-md focus-within:ring-2 focus-within:ring-brand-950"
    >
      <motion.a
        href={categoryHref}
        whileHover={hoverGestures.lift}
        whileTap={tapGestures.compress}
        className="relative block focus:outline-none"
        aria-label={`Explore ${category.name} collection`}
      >
        <Image
          src={imageUrl}
          alt={category.name}
          fill
          sizes="(max-width: 640px) 260px, 280px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        <div
          data-slot="category-card-footer"
          className="absolute bottom-0 inset-x-0 backdrop-blur-[5px] bg-white/55 px-5 py-1.5 flex items-center justify-center transition-colors group-hover:bg-white/70"
        >
          <Text
            as="span"
            variant="body-2-semibold"
            weight="bold"
            className="text-[16px] leading-[1.3] tracking-normal uppercase text-[#232323] text-center truncate w-full"
          >
            {category.name}
          </Text>
        </div>
      </motion.a>
    </Card>
  );
};

export default CategoryCard;
