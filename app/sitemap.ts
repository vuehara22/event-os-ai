import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return [
    "",
    "platform",
    "solutions",
    "pricing",
    "integrations",
    "contact",
    "catalog",
  ].map((p) => ({ url: new URL("/" + p, base).href }));
}
