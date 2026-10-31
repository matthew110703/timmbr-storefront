import type { Metadata } from "next";
import { DM_Serif_Display, Manrope, Outfit } from "next/font/google";
import { GlobalHeader } from "@timmbr/cms";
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
            variant="checkout"
            zoneContext="checkout"
            assets={{
              logo: "/checkout/timmbr-logo.png",
              miniLogo: "/checkout/timmbr-leaf.png",
            }}
          />
          <main className="flex-1">
            <Container maxWidth="2xl" padded className="pb-36 lg:pb-16">
              {children}
            </Container>
          </main>
          {/* Session (expiry, cross-tab sign-out) shared with every zone via @timmbr/auth */}
          <AuthModalHost />
        </TimmbrConfigProvider>
      </body>
    </html>
  );
}
