import { safeReturnTo } from "@timmbr/auth/contract";

/** Storefront path for sign-in bounce (shell host, not zone-relative). */
export function publicAccountReviewPath(zonePath: string): string {
  return zonePath.startsWith("/account") ? zonePath : `/account${zonePath}`;
}

export function withInboundReturnTo(
  zonePath: string,
  inboundReturnTo?: string | null,
): string {
  if (!inboundReturnTo) {
    return zonePath;
  }
  const safe = safeReturnTo(inboundReturnTo);
  const split = zonePath.indexOf("?");
  const base = split === -1 ? zonePath : zonePath.slice(0, split);
  const params = new URLSearchParams(
    split === -1 ? "" : zonePath.slice(split + 1),
  );
  params.set("returnTo", safe);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}
