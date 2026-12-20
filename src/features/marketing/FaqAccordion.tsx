"use client";

import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { FAQ_ITEMS, type FaqItem } from "@/lib/site-data";

interface FaqAccordionProps {
  enableSearch?: boolean;
  limit?: number;
}

const CATEGORY_LABELS: Record<FaqItem["categoria"] | "todas", string> = {
  todas: "Todas",
  plataforma: "Plataforma",
  editor_2d_3d: "Editores 2D e 3D",
  escaneamento_ia: "Escaneamento e IA",
  planos_lgpd: "Planos e LGPD",
};

export function FaqAccordion({ enableSearch = false, limit }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FaqItem["categoria"] | "todas">("todas");

  const filtered = FAQ_ITEMS.filter((item) => {
    const matchesCat = category === "todas" || item.categoria === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      item.pergunta.toLowerCase().includes(q) ||
      item.resposta.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const visibleItems = limit ? filtered.slice(0, limit) : filtered;

  return (
    <div className="space-y-6">
      {enableSearch && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#20242B]/60" />
            <input
              id="faq-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar nas perguntas frequentes..."
              className="h-11 w-full rounded-[8px] border border-[#BCC3CE] bg-[#DDE1E6] pl-10 pr-4 text-sm text-[#20242B] placeholder:text-[#20242B]/55"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(CATEGORY_LABELS) as Array<keyof typeof CATEGORY_LABELS>).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-[6px] px-3 py-1.5 text-xs font-medium cursor-pointer border transition-colors ${
                    category === cat
                      ? "bg-[#FF7518] text-[#16191F] border-[#FF7518]"
                      : "bg-[#292F38] text-[#DDE1E6] border-[#343B47] hover:bg-[#313844]"
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="rounded-[10px] border border-[#343B47] bg-[#292F38] p-8 text-center text-sm text-[#9EA6B3]">
          Nenhuma pergunta encontrada para &ldquo;{query}&rdquo;. Você pode abrir uma
          solicitação diretamente na Central de Suporte.
        </div>
      ) : (
        <div className="divide-y divide-[#343B47] overflow-hidden rounded-[10px] border border-[#343B47] bg-[#292F38]">
          {visibleItems.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  id={`faq-trigger-${item.id}`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#313844] cursor-pointer"
                >
                  <span className="font-[family-name:var(--font-space-grotesk)] text-base font-medium text-[#DDE1E6] sm:text-lg">
                    {item.pergunta}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#FF7518] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="border-t border-[#343B47] bg-[#20242B] px-6 py-5 text-sm leading-relaxed text-[#DDE1E6]/85"
                  >
                    {item.resposta}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
