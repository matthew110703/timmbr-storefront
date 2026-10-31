"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@timmbr/utils";
import { Text, LinkButton, Divider } from "@timmbr/ui";
import type { SaleBannerItem, SaleBannerSectionData } from "@/lib/api/types";
import { MOCK_DEFAULT_SALE_BANNER_LAYER } from "@/app/mock";

const DEFAULT_DIVIDER_COLOR = "rgba(247, 241, 230, 0.35)";

export interface SaleBannerProps {
  data: SaleBannerSectionData;
}

const DEFAULT_TITLE_COLOR = "#fbf8f3";
const DEFAULT_SUBTITLE_COLOR = "rgba(247, 241, 230, 0.8)";
const DEFAULT_CTA_COLOR = "#fbf8f3";
const DEFAULT_CTA_BORDER_COLOR = "rgba(247, 241, 230, 0.3)";

function SaleBannerSegment({
  item,
  titleColor,
  subtitleColor,
}: {
  item: SaleBannerItem;
  titleColor: string;
  subtitleColor: string;
}) {
  return (
    <div className="flex shrink-0 flex-col items-center justify-center gap-1 text-center whitespace-nowrap">
      <Text
        as="span"
        weight="bold"
        foreground="white"
        style={{ color: titleColor }}
        className="text-[16px] tracking-[0.5px]"
      >
        {item.title}
      </Text>
      {item.subtitle &&
        (item.href ? (
          <LinkButton
            href={item.href}
            crossZone
            variant="link"
            style={{ color: subtitleColor }}
            className="h-auto p-0 text-[12px] font-medium hover:no-underline"
          >
            {item.subtitle}
          </LinkButton>
        ) : (
          <Text
            as="span"
            weight="medium"
            foreground="inherit"
            style={{ color: subtitleColor }}
            className="text-[12px]"
          >
            {item.subtitle}
          </Text>
        ))}
    </div>
  );
}

/**
 * Maroon promo strip rendered below NavHeader (Figma sale-banner 250:941).
 * Desktop-only; CMS-driven items + optional CTA.
 */
export function SaleBanner({ data }: SaleBannerProps) {
  const backgroundUrl = data.backgroundUrl || MOCK_DEFAULT_SALE_BANNER_LAYER;
  const items = data.items ?? [];
  const cta = data.cta;
  const appearance = data.appearance;
  const hasCta = Boolean(cta?.label && cta?.path);

  const titleColor = appearance?.titleColor ?? DEFAULT_TITLE_COLOR;
  const subtitleColor = appearance?.subtitleColor ?? DEFAULT_SUBTITLE_COLOR;
  const ctaColor = appearance?.ctaColor ?? DEFAULT_CTA_COLOR;
  const ctaBorderColor = appearance?.ctaBorderColor ?? DEFAULT_CTA_BORDER_COLOR;
  const dividerColor = appearance?.dividerColor ?? DEFAULT_DIVIDER_COLOR;

  const rowChildren: React.ReactNode[] = [];

  items.forEach((item, index) => {
    rowChildren.push(
      <SaleBannerSegment
        key={`segment-${item.title}-${index}`}
        item={item}
        titleColor={titleColor}
        subtitleColor={subtitleColor}
      />,
    );
    if (index < items.length - 1 || hasCta) {
      rowChildren.push(
        <Divider
          key={`divider-${index}`}
          orientation="vertical"
          className="h-10 shrink-0"
          style={{
            backgroundColor: dividerColor,
            borderColor: dividerColor,
          }}
        />,
      );
    }
  });

  if (hasCta && cta) {
    rowChildren.push(
      <LinkButton
        key="cta"
        href={cta.path}
        crossZone
        variant="outline"
        style={{ color: ctaColor, borderColor: ctaBorderColor }}
        className="h-[42px] w-[120px] shrink-0 rounded-[4px] bg-transparent px-7 py-3 text-[16px] font-bold tracking-[0.5px] hover:bg-white/5"
      >
        {cta.label}
      </LinkButton>,
    );
  }

  return (
    <div
      data-slot="shell-sale-banner"
      className={cn("relative hidden w-full lg:block", appearance?.className)}
      role="region"
      aria-label="Promotions"
    >
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <Image
          src={backgroundUrl}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-[rgba(58,17,25,0.85)]" />
      </div>

      <div className="relative z-10 flex items-center justify-around gap-0 px-24 xl:px-32 py-4">
        {rowChildren}
      </div>
    </div>
  );
}
