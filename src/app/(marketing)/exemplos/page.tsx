import type { Metadata } from "next";
import { ExamplesGallery } from "@/features/marketing/ExamplesGallery";

export const metadata: Metadata = {
  title: "Exemplos de Projetos",
  description:
    "Explore estudos arquitetônicos de referência no Home Designer 3D: residências completas, cozinhas planejadas, áreas gourmet e fachadas contemporâneas.",
};

export default function ExemplosPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
            Portfólio de Referência
          </p>
          <h1 className="vt-page-title mt-3 font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-[-0.03em] text-[#DDE1E6] sm:text-5xl">
            Exemplos arquitetônicos com especificações reais em metros.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#9EA6B3]">
            Filtre por tipologia e inspecione a ficha técnica completa de cada
            estudo — incluindo área, pavimentos, pé-direito, ambientes e
            acabamentos previstos.
          </p>
        </div>

        <div className="mt-12">
          <ExamplesGallery showFilters />
        </div>
      </div>
    </div>
  );
}
