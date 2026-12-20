import type { Metadata } from "next";
import { ModulesExplorer } from "@/features/marketing/ModulesExplorer";
import { LinkButton } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Funcionalidades",
  description:
    "Conheça os 8 módulos arquitetônicos do Home Designer 3D: Editor 2D em metros, Motor 3D sincronizado, Biblioteca GLB, Materiais PBR, Captura Real, IA, Renderização e Orçamentos.",
};

export default function FuncionalidadesPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
            Especificação Técnica
          </p>
          <h1 className="vt-page-title mt-3 font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-[-0.03em] text-[#DDE1E6] sm:text-5xl">
            Cada módulo projetado para trabalhar sobre a mesma geometria real.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#9EA6B3]">
            A arquitetura do Home Designer 3D separa claramente o que roda
            diretamente no navegador em tempo real e o que utiliza infraestrutura
            em nuvem ou APIs especializadas.
          </p>
        </div>

        <div className="mt-12">
          <ModulesExplorer />
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[12px] border border-[#343B47] bg-[#16191F] p-8 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-[#DDE1E6]">
              Quer ver como os módulos se aplicam a projetos residenciais?
            </h2>
            <p className="mt-2 text-sm text-[#9EA6B3]">
              Inspecione as fichas técnicas de referência com áreas, pavimentos e
              materiais especificados.
            </p>
          </div>
          <LinkButton href="/exemplos" variant="primary" size="lg">
            Ver exemplos de projetos
            <ArrowRight className="h-4 w-4" />
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
