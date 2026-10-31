import * as React from "react";
import Image from "next/image";
import { Heading, Text, Stack, Inline, LinkButton } from "@timmbr/ui";
import { ArrowRight } from "@timmbr/icons";
import type { HeroSectionData } from "@/lib/api/types";
import { strings } from "@/app/strings";
import { MOCK_DEFAULT_HERO_BANNER } from "@/app/mock";

export interface HeroProps {
  data?: HeroSectionData | null;
  title?: string;
  className?: string;
}

/**
 * Shell Landing Page Hero Section.
 * Full-bleed banner under the header; CMS-driven with local string/image fallbacks.
 * CTAs render only when provided by CMS.
 */
export const Hero: React.FC<HeroProps> = ({
  data,
  title: titleProp,
  className,
}) => {
  const title = titleProp || data?.title || strings.hero.title;
  const eyebrow = data?.eyebrow || strings.hero.eyebrow;
  const description = data?.description || strings.hero.description;
  const bannerUrl = data?.bannerUrl || MOCK_DEFAULT_HERO_BANNER;
  const primaryCta = data?.cta?.primary;
  const secondaryCta = data?.cta?.secondary;

  const hasPrimary = Boolean(primaryCta?.label && primaryCta?.path);
  const hasSecondary = Boolean(secondaryCta?.label && secondaryCta?.path);
  const hasCtas = hasPrimary || hasSecondary;

  return (
    <section
      aria-label={title}
      data-slot="shell-hero-section"
      className={`relative w-full min-h-[560px] sm:min-h-[640px] lg:min-h-[700px] flex items-start mb-12 sm:mb-16 lg:mb-20 ${className ?? ""}`}
    >
      <div className="absolute inset-0 z-0">
        <Image
          src={bannerUrl}
          alt={strings.hero.bannerAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-black/30" />
      </div>

      <Stack
        align="start"
        gap={3}
        className="relative z-10 w-full max-w-2xl left-[3%]! md:left-[5%]! xl:left-[10%]! px-6 sm:px-12 lg:px-20 pt-12 sm:pt-16 lg:pt-20 pb-16"
        style={{
          left: "7% !important",
        }}
      >
        {eyebrow && (
          <Text
            as="span"
            font="title"
            weight="bold"
            className="text-xs sm:text-[13px] tracking-[2.34px] uppercase text-bg-1"
          >
            {eyebrow}
          </Text>
        )}

        <Heading
          level={1}
          font="display"
          foreground="white"
          className="font-display! text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight uppercase"
        >
          {title}
        </Heading>

        {description && (
          <Text
            as="p"
            variant="subtitle-1"
            weight="light"
            foreground="white"
            className="opacity-90 max-w-xl font-sans font-light"
          >
            {description}
          </Text>
        )}

        {hasCtas && (
          <Inline gap={3} align="center" className="pt-2">
            {hasPrimary && primaryCta && (
              <LinkButton
                href={primaryCta.path}
                crossZone
                size="lg"
                className="border border-white/70 hover:border-white hover:bg-white/10 text-white font-sans font-semibold text-[15.5px] px-7 py-3.5 rounded-xs bg-transparent transition-colors shadow-sm cursor-pointer"
              >
                {primaryCta.label}
              </LinkButton>
            )}

            {hasSecondary && secondaryCta && (
              <LinkButton
                href={secondaryCta.path}
                crossZone
                size="lg"
                rightIcon={<ArrowRight className="size-4" />}
                className="border border-white/50 hover:border-white hover:bg-white/10 text-white font-sans font-medium text-[15.5px] px-7 py-3.5 rounded-xs bg-transparent transition-colors shadow-sm cursor-pointer"
              >
                {secondaryCta.label}
              </LinkButton>
            )}
          </Inline>
        )}
      </Stack>
    </section>
  );
};

export default Hero;
