import type { MetadataRoute } from "next";
import { SITE_META } from "@/lib/site-data";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_META.nome,
    short_name: "HomeDesigner3D",
    description: SITE_META.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#20242B",
    theme_color: "#20242B",
  };
}
