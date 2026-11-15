import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@timmbr/ui",
    "@timmbr/theme",
    "@timmbr/motion",
    "@timmbr/icons",
    "@timmbr/hooks",
    "@timmbr/utils",
    "@timmbr/auth",
    "@timmbr/cms",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-dc2a8fc90be54a65b2d2000bed9fc8d2.r2.dev",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  reactCompiler: true,
  experimental: {
    serverActions: {
      allowedOrigins: [process.env.NEXT_PUBLIC_DOMAIN || "localhost:3000"],
    },
  },

  async rewrites() {
    // Rewrites are baked in at build time. On a Vercel build, a missing zone URL
    // would silently fall back to localhost and 404 every cross-zone path, so
    // fail instead. Sensitive Vercel vars are empty in `vercel pull`, so these
    // must be plain (non-sensitive) vars.
    if (process.env.VERCEL) {
      const missing = [
        "CATALOG_ZONE_URL",
        "CHECKOUT_ZONE_URL",
        "ACCOUNT_ZONE_URL",
      ].filter((key) => {
        const value = process.env[key];
        return !value || /\/\/(localhost|127\.0\.0\.1)\b/.test(value);
      });
      if (missing.length) {
        throw new Error(
          `Missing zone URL(s) for the Vercel build: ${missing.join(", ")}. ` +
            "Set them as non-sensitive env vars on the shell project " +
            "(Sensitive vars are not available to `vercel pull`).",
        );
      }
    }

    const CATALOG_ZONE_URL =
      process.env.CATALOG_ZONE_URL || "http://localhost:3001";
    const CHECKOUT_ZONE_URL =
      process.env.CHECKOUT_ZONE_URL || "http://localhost:3002";
    const ACCOUNT_ZONE_URL =
      process.env.ACCOUNT_ZONE_URL || "http://localhost:3003";

    return [
      // Secondary zone: catalog (Port 3001). It has no basePath and owns
      // both /products and /category.
      {
        source: "/products",
        destination: `${CATALOG_ZONE_URL}/products`,
      },
      {
        source: "/products/:path*",
        destination: `${CATALOG_ZONE_URL}/products/:path*`,
      },
      {
        source: "/category",
        destination: `${CATALOG_ZONE_URL}/category`,
      },
      {
        source: "/category/:path*",
        destination: `${CATALOG_ZONE_URL}/category/:path*`,
      },
      {
        source: "/catalog-static/:path*",
        destination: `${CATALOG_ZONE_URL}/catalog-static/:path*`,
      },

      // Secondary zone: checkout (Port 3002)
      {
        source: "/checkout",
        destination: `${CHECKOUT_ZONE_URL}/checkout`,
      },
      {
        source: "/checkout/:path*",
        destination: `${CHECKOUT_ZONE_URL}/checkout/:path*`,
      },
      {
        source: "/checkout-static/:path*",
        destination: `${CHECKOUT_ZONE_URL}/checkout-static/:path*`,
      },

      // Secondary zone: account (Port 3003)
      {
        source: "/account",
        destination: `${ACCOUNT_ZONE_URL}/account`,
      },
      {
        source: "/account/:path*",
        destination: `${ACCOUNT_ZONE_URL}/account/:path*`,
      },
      {
        source: "/account-static/:path*",
        destination: `${ACCOUNT_ZONE_URL}/account-static/:path*`,
      },
    ];
  },
};

export default nextConfig;
