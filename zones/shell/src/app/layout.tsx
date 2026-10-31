import type { Metadata } from "next";
import { DM_Serif_Display, Manrope, Outfit } from "next/font/google";
import { GlobalFooter, GlobalHeader } from "@timmbr/cms";
import { TimmbrConfigProvider, ZoneProgress } from "@timmbr/ui";
import { getLandingSaleBanner } from "@/lib/api/cms";
import { AuthModalHost } from "@timmbr/auth";
import { FALLBACK_AUTH_BANNER } from "@/lib/auth/server";
import { ShellSaleBanner } from "@/components/Header/ShellSaleBanner";
import { ASSETS } from "../../public";
import "./globals.css";
import { strings } from "./strings";

const dmSerif = DM_Serif_Display({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const manrope = Manrope({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const outfit = Outfit({
  weight: ["500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-title",
  display: "swap",
});

export const metadata: Metadata = {
  title: strings.metadata.title,
  description: strings.metadata.description,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const saleBanner = await getLandingSaleBanner();

  return (
    <html
      lang="en"
      data-theme="light"
      style={{ colorScheme: "light" }}
      className={`${manrope.variable} ${dmSerif.variable} ${outfit.variable}`}
    >
      <body className="flex min-h-screen flex-col">
        <TimmbrConfigProvider config={{ theme: { mode: "light" } }}>
          <ZoneProgress />
          <GlobalHeader
            variant="store"
            zoneContext="shell"
            assets={{
              logo: ASSETS.brandLogo,
              miniLogo: ASSETS.brandMiniLogo,
            }}
            useStickyShell
            navHeaderClassName="shadow-sm backdrop-blur-md bg-bg-2/95"
            belowNav={<ShellSaleBanner data={saleBanner} />}
          />
          <main className="flex-1 overflow-x-clip">{children}</main>
          <GlobalFooter
            zoneContext="shell"
            assets={{ logo: ASSETS.brandLogo }}
          />
          {/* Session + sign-in modal (shared with every zone via @timmbr/auth) */}
          <AuthModalHost fallbackBanner={FALLBACK_AUTH_BANNER} />
        </TimmbrConfigProvider>
      </body>
    </html>
  );
}
