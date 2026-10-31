import * as React from "react";
import Image from "next/image";
import { Stack, Text } from "@timmbr/ui";
import type { PerksAndOffersSectionData, PerkItem } from "@/lib/api/types";
import { strings } from "@/app/strings";
import { MOCK_PERKS } from "@/app/mock";
import { ScallopEdgeSvg } from "@/assets";

export interface PerksAndOffersProps {
  data?: PerksAndOffersSectionData | null;
  title?: string;
  className?: string;
}

const NOTCH_SIZE_PX = 18;

/**
 * Shell Landing Page Perks and Offers Section (Server Component).
 * Coupon ticket edges per Figma ticket-body (246:653).
 */
export const PerksAndOffers: React.FC<PerksAndOffersProps> = ({
  data,
  title: titleProp,
  className,
}) => {
  const title = titleProp || data?.title || strings.perksAndOffers.title;
  const discount = data?.discount || strings.perksAndOffers.discount;
  const perks = data?.perks && data.perks.length > 0 ? data.perks : MOCK_PERKS;

  const prefix = discount.prefix ?? "FLAT";
  const symbol = discount.symbol ?? "₹";
  const rawValue = discount.value ?? 9000;
  const formattedValue =
    typeof rawValue === "number"
      ? rawValue.toLocaleString("en-IN")
      : String(rawValue);
  const suffix = discount.suffix ?? "OFF";
  const discountLabel = discount.label ?? "On Your 1st Purchase";

  return (
    <section
      aria-label={title}
      data-slot="shell-perks-and-offers"
      className={`w-full  ${className ?? ""}`}
    >
      <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16 xl:gap-20">
        <div
          data-slot="offer-ticket-card"
          className="relative bg-primary h-[76px] rounded-[3px] shadow-xs flex items-stretch w-full max-w-[725px] lg:w-auto shrink-0 overflow-visible"
        >
          <div className="relative flex flex-1 min-w-0 h-full items-center justify-center gap-2 sm:gap-2.5 px-3 sm:px-6">
            <Text
              as="span"
              foreground="white"
              className="font-sans font-extrabold text-lg sm:text-2xl lg:text-[32px] tracking-tight leading-none whitespace-nowrap"
            >
              {prefix}
            </Text>

            <div className="flex items-start gap-0.5 sm:gap-1 leading-none">
              <Text
                as="span"
                weight="bold"
                foreground="white"
                className="text-xs sm:text-sm lg:text-[20px] pt-1"
              >
                {symbol}
              </Text>
              <Text
                as="span"
                foreground="white"
                className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-[47px] leading-none tracking-tight whitespace-nowrap"
              >
                {formattedValue}
              </Text>
            </div>

            <Text
              as="span"
              font="display"
              italic
              foreground="white"
              className="text-lg sm:text-2xl lg:text-[32px] leading-none whitespace-nowrap"
            >
              {suffix}
            </Text>
          </div>

          {/* Strap divider + top/bottom notches */}
          <div
            aria-hidden="true"
            className="relative w-0 shrink-0 self-stretch border-r border-dashed border-white/40"
          >
            <span
              className="absolute left-1/2 -translate-x-1/2 rounded-full bg-bg-1 z-10"
              style={{
                width: NOTCH_SIZE_PX,
                height: NOTCH_SIZE_PX,
                top: -NOTCH_SIZE_PX / 2,
              }}
            />
            <span
              className="absolute left-1/2 -translate-x-1/2 rounded-full bg-bg-1 z-10"
              style={{
                width: NOTCH_SIZE_PX,
                height: NOTCH_SIZE_PX,
                bottom: -NOTCH_SIZE_PX / 2,
              }}
            />
          </div>

          <div className="relative h-full w-[170px] sm:w-[220px] lg:w-[259px] shrink-0 flex items-center justify-center px-3 sm:pr-5 text-center">
            <Text
              as="span"
              weight="bold"
              className="text-xs sm:text-sm lg:text-[18px] text-[#f7f1e6] leading-tight"
            >
              {discountLabel}
            </Text>
          </div>

          <ScallopEdgeSvg />
        </div>

        <div
          data-slot="perks-row"
          className="flex items-center justify-center gap-5 sm:gap-8 lg:gap-9 xl:gap-10 w-full lg:w-auto shrink-0"
        >
          {perks.map((perk: PerkItem, index: number) => (
            <Stack
              key={perk.label || index}
              align="center"
              gap={1}
              className="shrink-0 text-center"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 relative flex items-center justify-center shrink-0">
                {perk.iconUrl ? (
                  <Image
                    src={perk.iconUrl}
                    alt={perk.label}
                    width={36}
                    height={36}
                    className="object-contain w-8 h-8 sm:w-9 sm:h-9"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-grey-800/10 flex items-center justify-center text-grey-800" />
                )}
              </div>

              <Text
                as="span"
                italic
                weight="semibold"
                className="font-serif text-xs sm:text-sm lg:text-[15.5px] text-grey-800 whitespace-nowrap leading-tight"
              >
                {perk.label}
              </Text>
            </Stack>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PerksAndOffers;
