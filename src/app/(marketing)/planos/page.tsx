import type { Metadata } from "next";
import { PricingSection } from "@/features/marketing/PricingSection";
import { PRICING_PLANS } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Planos e Preços",
  description:
    "Compare os planos Gratuito, Básico, Profissional e Avançado do Home Designer 3D com limites claros de projetos, armazenamento, renderizações, IA e exportações.",
};

export default function PlanosPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
            Estrutura Comercial
          </p>
          <h1 className="vt-page-title mt-3 font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-[-0.03em] text-[#DDE1E6] sm:text-5xl">
            Planos dimensionados para cada volume de projetos.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#9EA6B3]">
            Todos os limites são aplicados de forma transparente no servidor. A
            ativação de pagamentos recorrentes (Mercado Pago / Stripe com
            confirmação via webhook) será integrada na Etapa 12.
          </p>
        </div>

        <div className="mt-12">
          <PricingSection />
        </div>

        {/* Tabela Comparativa */}
        <div className="mt-16 overflow-hidden rounded-[12px] border border-[#343B47] bg-[#16191F]">
          <div className="border-b border-[#343B47] px-6 py-5">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold text-[#DDE1E6]">
              Comparativo Técnico de Limites por Plano
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#343B47] bg-[#20242B] font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase text-[#9EA6B3]">
                  <th className="px-6 py-4">Recurso</th>
                  {PRICING_PLANS.map((p) => (
                    <th key={p.id} className="px-6 py-4 text-[#DDE1E6]">
                      {p.nome}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#343B47] text-[#DDE1E6]/90">
                {(
                  [
                    ["Projetos ativos", "projetos"],
                    ["Armazenamento em nuvem", "armazenamento"],
                    ["Renderizações", "renderizacoes"],
                    ["Operações de IA", "creditosIA"],
                    ["Biblioteca de Objetos 3D", "biblioteca"],
                    ["Formatos de Exportação", "exportacoes"],
                  ] as const
                ).map(([label, field]) => (
                  <tr key={field} className="hover:bg-[#20242B]/60">
                    <td className="px-6 py-4 font-medium text-[#DDE1E6]">
                      {label}
                    </td>
                    {PRICING_PLANS.map((p) => (
                      <td key={p.id} className="px-6 py-4 text-xs text-[#9EA6B3]">
                        {p.limites[field]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
