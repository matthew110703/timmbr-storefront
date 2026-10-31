"use client";

import { usePathname } from "next/navigation";
import type { SaleBannerSectionData } from "@/lib/api/types";
import { SaleBanner } from "./SaleBanner";

/** Landing sale banner below the sticky header on `/` only. */
export function ShellSaleBanner({
  data,
}: {
  data: SaleBannerSectionData | null;
}) {
  const pathname = usePathname();
  if (!data || pathname !== "/") return null;
  return <SaleBanner data={data} />;
}
