import type { MetadataRoute } from "next";
import { SITE_META } from "@/lib/site-data";
import { assetPath } from "@/lib/asset-path";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_META.nome,
    short_name: "HomeDesigner3D",
    description: SITE_META.tagline,
    start_url: "/studio/",
    display: "standalone",
    orientation: "any",
    background_color: "#20242B",
    theme_color: "#20242B",
    icons: [
      {
        src: assetPath("/icons/icon-192.png"),
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: assetPath("/icons/icon-512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
