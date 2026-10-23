import type { NextConfig } from "next";

if (process.env.NODE_ENV === "production") {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl || !/^https:\/\/[^/]+/i.test(siteUrl))
    throw new Error("NEXT_PUBLIC_SITE_URL must be an absolute https URL for a production build.");
}

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
