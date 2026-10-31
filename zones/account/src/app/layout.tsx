import type { Metadata } from "next";
import { DM_Serif_Display, Manrope, Outfit } from "next/font/google";
import { GlobalFooter, GlobalHeader } from "@timmbr/cms";
import { TimmbrConfigProvider, Container, ZoneProgress } from "@timmbr/ui";
import { AuthModalHost } from "@timmbr/auth";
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
  const chromeAssets = {
    logo: "/account/timmbr-logo.png",
    miniLogo: "/account/timmbr-leaf.png",
  };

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
            zoneContext="account"
            assets={chromeAssets}
          />
          {/* Vertical page padding: the DS Container has no paddingY option yet. */}
          <main className="flex-1">
            <Container maxWidth="2xl" className="py-6 lg:py-10">
              {children}
            </Container>
          </main>
          <GlobalFooter
            zoneContext="account"
            assets={{ logo: chromeAssets.logo }}
          />
          {/* Session + sign-in modal, shared with every zone via @timmbr/auth */}
          <AuthModalHost />
        </TimmbrConfigProvider>
      </body>
    </html>
  );
}
