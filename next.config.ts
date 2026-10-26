import type { NextConfig } from "next";

// The public address of the site, used for canonical links, the sitemap and
// social previews. Set NEXT_PUBLIC_SITE_URL to your real domain once you have
// one. Until then it is picked up automatically from the host you deploy on, so
// a first deploy never fails just because this wasn't set.
function resolveSiteUrl(): string {
  const env = process.env;
  const candidates = [
    env.NEXT_PUBLIC_SITE_URL,
    env.URL, // Netlify: the site's main address
    env.CF_PAGES_URL, // Cloudflare Pages
    env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`, // Vercel
    env.RENDER_EXTERNAL_URL, // Render
    env.GITHUB_PAGES_URL,
  ];
  for (const c of candidates) {
    if (c && /^https?:\/\/[^/]+/i.test(c)) return c.replace(/^http:\/\/(?!localhost)/i, "https://").replace(/\/$/, "");
  }
  if (env.NODE_ENV === "production")
    console.warn(
      "\n⚠ NEXT_PUBLIC_SITE_URL is not set, so links in the sitemap and social previews use a placeholder address.\n" +
        "  The site still works. Set NEXT_PUBLIC_SITE_URL=https://your-domain in your host's environment settings when you have a domain.\n",
    );
  return "https://basis.invalid";
}

const siteUrl = resolveSiteUrl();

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_SITE_URL: siteUrl },
  // A 404 frame for addresses outside both the English and Arabic layouts (app/global-not-found.tsx).
  experimental: { globalNotFound: true },
};

export default nextConfig;
