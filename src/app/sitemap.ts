import type { MetadataRoute } from "next";
import { SITE_META } from "@/lib/site-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/funcionalidades",
    "/exemplos",
    "/planos",
    "/faq",
    "/contato",
    "/suporte",
    "/juridico",
    "/login",
    "/cadastro",
  ];

  return routes.map((route) => ({
    url: `${SITE_META.url}${route}`,
    lastModified: "2026-12-20",
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
