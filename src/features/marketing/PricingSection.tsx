"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { PRICING_PLANS } from "@/lib/site-data";
import { LinkButton } from "@/components/ui/Button";
import { runViewTransition } from "@/lib/view-transition";

type BillingCycle = "mensal" | "anual";

interface PricingSectionProps {
  compact?: boolean;
}

export function PricingSection({ compact = false }: PricingSectionProps) {
  const [cycle, setCycle] = useState<BillingCycle>("anual");

  const handleCycleChange = (nextCycle: BillingCycle) => {
    if (nextCycle === cycle) return;
    runViewTransition(() => {
      setCycle(nextCycle);
    });
  };

  return (
    <div>
      {/* Controle Mensal / Anual */}
      <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div
          role="group"
          aria-label="Periodicidade de cobrança"
          className="inline-flex rounded-[8px] border border-[#343B47] bg-[#16191F] p-1"
        >
          <button
            id="pricing-cycle-mensal"
            type="button"
            onClick={() => handleCycleChange("mensal")}
            aria-pressed={cycle === "mensal"}
            className={`rounded-[6px] px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              cycle === "mensal"
                ? "bg-[#DDE1E6] text-[#20242B]"
                : "text-[#9EA6B3] hover:text-[#DDE1E6]"
            }`}
          >
            Mensal
          </button>
          <button
            id="pricing-cycle-anual"
            type="button"
            onClick={() => handleCycleChange("anual")}
            aria-pressed={cycle === "anual"}
            className={`inline-flex items-center gap-2 rounded-[6px] px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              cycle === "anual"
                ? "bg-[#FF7518] text-[#16191F] font-semibold"
                : "text-[#9EA6B3] hover:text-[#DDE1E6]"
            }`}
          >
            <span>Anual</span>
            <span
              className={`rounded px-1.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] ${
                cycle === "anual"
                  ? "bg-[#16191F] text-[#DDE1E6]"
                  : "bg-[#292F38] text-[#FF7518]"
              }`}
            >
              -20%
            </span>
          </button>
        </div>

        <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#9EA6B3]">
          Valores de referência em BRL · Cobrança comercial ativada na Etapa 12
        </p>
      </div>

      {/* Cards de Planos */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {PRICING_PLANS.map((plan) => {
          const preco =
            cycle === "anual"
              ? plan.precoAnualMensalBRL
              : plan.precoMensalBRL;
          const isFeatured = Boolean(plan.destaque);

          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-[10px] p-6 border ${
                isFeatured
                  ? "bg-[#DDE1E6] text-[#20242B] border-[#DDE1E6] shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
                  : "bg-[#292F38] text-[#DDE1E6] border-[#343B47]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold">
                    {plan.nome}
                  </h3>
                  {isFeatured && (
                    <span className="rounded-[4px] bg-[#FF7518] px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[#16191F]">
                      Recomendado
                    </span>
                  )}
                </div>

                <p
                  className={`mt-2 min-h-[40px] text-xs leading-relaxed ${
                    isFeatured ? "text-[#20242B]/75" : "text-[#9EA6B3]"
                  }`}
                >
                  {plan.subtitulo}
                </p>

                <div
                  className={`mt-6 border-y py-5 ${
                    isFeatured ? "border-[#20242B]/15" : "border-[#343B47]"
                  }`}
                >
                  <div className="flex items-baseline gap-1">
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-sm">
                      R$
                    </span>
                    <span className="font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-[-0.03em]">
                      {preco}
                    </span>
                    <span
                      className={`text-xs ${
                        isFeatured ? "text-[#20242B]/70" : "text-[#9EA6B3]"
                      }`}
                    >
                      /mês
                    </span>
                  </div>
                  <p
                    className={`mt-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] ${
                      isFeatured ? "text-[#20242B]/65" : "text-[#9EA6B3]"
                    }`}
                  >
                    {preco === 0
                      ? "Sem cartão de crédito"
                      : cycle === "anual"
                      ? `Equivalente a R$ ${preco * 12}/ano`
                      : "Faturamento mensal flexível"}
                  </p>
                </div>

                <dl className="mt-5 space-y-2 font-[family-name:var(--font-jetbrains-mono)] text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className={isFeatured ? "text-[#20242B]/65" : "text-[#9EA6B3]"}>
                      Projetos
                    </dt>
                    <dd className="font-medium text-right">{plan.limites.projetos}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className={isFeatured ? "text-[#20242B]/65" : "text-[#9EA6B3]"}>
                      Storage
                    </dt>
                    <dd className="font-medium text-right">{plan.limites.armazenamento}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className={isFeatured ? "text-[#20242B]/65" : "text-[#9EA6B3]"}>
                      Renders
                    </dt>
                    <dd className="font-medium text-right">{plan.limites.renderizacoes}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className={isFeatured ? "text-[#20242B]/65" : "text-[#9EA6B3]"}>
                      IA
                    </dt>
                    <dd className="font-medium text-right">{plan.limites.creditosIA}</dd>
                  </div>
                </dl>

                {!compact && (
                  <ul
                    className={`mt-5 space-y-2 border-t pt-5 text-xs ${
                      isFeatured ? "border-[#20242B]/15" : "border-[#343B47]"
                    }`}
                  >
                    {plan.recursos.map((recurso) => (
                      <li key={recurso} className="flex items-start gap-2">
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            isFeatured ? "text-[#FF7518]" : "text-[#FF7518]"
                          }`}
                        />
                        <span>{recurso}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-7">
                <LinkButton
                  id={`plan-cta-${plan.id}`}
                  href={`/cadastro?plano=${plan.id}`}
                  variant={isFeatured ? "primary" : "silver"}
                  size="md"
                  className="w-full"
                >
                  {plan.ctaLabel}
                </LinkButton>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
