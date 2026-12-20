import type { MetadataRoute } from "next";
import { SITE_META } from "@/lib/site-data";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/", "/studio/", "/dashboard/"],
      },
    ],
    sitemap: `${SITE_META.url}/sitemap.xml`,
  };
}
