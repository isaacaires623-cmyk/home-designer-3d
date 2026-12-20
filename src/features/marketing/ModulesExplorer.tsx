"use client";

import { useState } from "react";
import { Check, Cpu, Cloud, Globe } from "lucide-react";
import { PLATFORM_MODULES, type PlatformModule } from "@/lib/site-data";
import { Badge } from "@/components/ui/Badge";
import { runViewTransition } from "@/lib/view-transition";

type CategoryFilter = "todos" | PlatformModule["categoria"];

const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: "todos", label: "Todos os módulos (8)" },
  { key: "arquitetura", label: "Planta 2D e Motor 3D" },
  { key: "interiores", label: "Biblioteca e Interiores" },
  { key: "ia_captura", label: "Captura Real e IA" },
  { key: "gestao_exportacao", label: "Render, Exportação e Orçamento" },
];

export function ModulesExplorer() {
  const [selected, setSelected] = useState<CategoryFilter>("todos");

  const items =
    selected === "todos"
      ? PLATFORM_MODULES
      : PLATFORM_MODULES.filter((m) => m.categoria === selected);

  const handleSelect = (next: CategoryFilter) => {
    if (next === selected) return;
    runViewTransition(() => {
      setSelected(next);
    });
  };

  return (
    <div>
      <div
        role="group"
        aria-label="Filtrar módulos da plataforma"
        className="mb-8 flex flex-wrap gap-2"
      >
        {CATEGORY_TABS.map((tab) => {
          const active = tab.key === selected;
          return (
            <button
              key={tab.key}
              id={`module-filter-${tab.key}`}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelect(tab.key)}
              className={`rounded-[6px] px-4 py-2 text-sm font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-[#FF7518] text-[#16191F] border-[#FF7518]"
                  : "bg-[#292F38] text-[#DDE1E6] border-[#343B47] hover:bg-[#313844]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {items.map((mod) => {
          const ExecIcon =
            mod.execucao === "Navegador"
              ? Globe
              : mod.execucao === "Navegador + Nuvem"
              ? Cpu
              : Cloud;

          return (
            <article
              key={mod.id}
              className="flex flex-col justify-between rounded-[10px] border border-[#343B47] bg-[#DDE1E6] p-6 text-[#20242B] sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#20242B]/15 pb-4">
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold tracking-[0.1em] text-[#20242B]/70">
                    {mod.codigo}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#20242B]/10 px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-medium text-[#20242B]">
                      <ExecIcon className="h-3.5 w-3.5 text-[#FF7518]" />
                      {mod.execucao}
                    </span>
                    <Badge tone="dark">{mod.etapaEntrega}</Badge>
                  </div>
                </div>

                <h2 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-xl font-semibold tracking-[-0.02em] text-[#20242B] sm:text-2xl">
                  {mod.titulo}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#20242B]/80">
                  {mod.resumo}
                </p>

                <ul className="mt-5 space-y-2 border-t border-[#20242B]/15 pt-4">
                  {mod.capacidades.map((cap) => (
                    <li
                      key={cap}
                      className="flex items-start gap-2.5 text-sm text-[#20242B]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7518]" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
