import type { Metadata } from "next";
import { StudioWorkspace } from "@/features/studio/StudioWorkspace";

export const metadata: Metadata = {
  title: "Studio 2D & 3D",
  description:
    "Projete plantas baixas em metros reais e visualize automaticamente sua casa em 3D com móveis, materiais e iluminação dia/noite.",
};

export default function StudioPage() {
  return <StudioWorkspace />;
}
