"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Maximize2, X } from "lucide-react";
import { PROJECT_EXAMPLES, type ProjectExample } from "@/lib/site-data";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { runViewTransition } from "@/lib/view-transition";
import { assetPath } from "@/lib/asset-path";

type FilterCategory = "todos" | ProjectExample["categoria"];

const FILTERS: { key: FilterCategory; label: string }[] = [
  { key: "todos", label: "Todos os Projetos" },
  { key: "residencial", label: "Residencial" },
  { key: "area_gourmet", label: "Interiores & Gourmet" },
  { key: "fachada", label: "Fachadas & Externo" },
];

interface ExamplesGalleryProps {
  showFilters?: boolean;
}

export function ExamplesGallery({ showFilters = true }: ExamplesGalleryProps) {
  const [filter, setFilter] = useState<FilterCategory>("todos");
  const [selected, setSelected] = useState<ProjectExample | null>(null);

  const visibleProjects =
    filter === "todos"
      ? PROJECT_EXAMPLES
      : PROJECT_EXAMPLES.filter((p) => p.categoria === filter);

  const handleFilter = (nextFilter: FilterCategory) => {
    if (nextFilter === filter) return;
    runViewTransition(() => {
      setFilter(nextFilter);
    });
  };

  const handleOpen = (project: ProjectExample) => {
    runViewTransition(() => {
      setSelected(project);
    });
  };

  const handleClose = () => {
    runViewTransition(() => {
      setSelected(null);
    });
  };

  return (
    <div>
      {showFilters && (
        <div
          role="group"
          aria-label="Filtrar exemplos de projetos por categoria"
          className="mb-8 flex flex-wrap gap-2"
        >
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                id={`example-filter-${item.key}`}
                type="button"
                onClick={() => handleFilter(item.key)}
                aria-pressed={active}
                className={`rounded-[6px] px-4 py-2 text-sm font-medium transition-colors cursor-pointer border ${
                  active
                    ? "bg-[#FF7518] text-[#16191F] border-[#FF7518]"
                    : "bg-[#292F38] text-[#DDE1E6] border-[#343B47] hover:bg-[#313844]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleProjects.map((project) => (
          <article
            key={project.id}
            className="group flex flex-col overflow-hidden rounded-[10px] border border-[#343B47] bg-[#DDE1E6] text-[#20242B] transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#16191F]">
              <Image
                src={assetPath(project.imagem)}
                alt={project.imagemAlt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute top-3 left-3">
                <Badge tone="dark">{project.categoriaLabel}</Badge>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold tracking-[-0.02em] text-[#20242B]">
                  {project.titulo}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#20242B]/80">
                  {project.resumo}
                </p>

                <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-[#20242B]/15 pt-4 font-[family-name:var(--font-jetbrains-mono)] text-xs">
                  <div>
                    <dt className="text-[10px] uppercase text-[#20242B]/60">
                      Área
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#20242B]">
                      {project.areaTotalM2} m²
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[#20242B]/60">
                      Pavimentos
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#20242B]">
                      {project.pavimentos}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[#20242B]/60">
                      Pé-direito
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#20242B]">
                      {project.peDireitoM.toFixed(2).replace(".", ",")} m
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 pt-2">
                <Button
                  id={`example-inspect-${project.id}`}
                  type="button"
                  variant="dark"
                  size="sm"
                  onClick={() => handleOpen(project)}
                  className="w-full justify-between"
                >
                  <span>Inspecionar ficha técnica</span>
                  <Maximize2 className="h-3.5 w-3.5 text-[#FF7518]" />
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Modal de Ficha Técnica Completa */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191F]/85 p-4 backdrop-blur-sm"
          onClick={handleClose}
        >
          <div
            data-lenis-prevent
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[12px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/8] w-full bg-[#16191F]">
              <Image
                src={assetPath(selected.imagem)}
                alt={selected.imagemAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
              />
              <button
                id="project-modal-close"
                type="button"
                aria-label="Fechar ficha técnica"
                onClick={handleClose}
                className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#16191F]/90 text-[#DDE1E6] border border-[#343B47] hover:bg-[#FF7518] hover:text-[#16191F] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge tone="orange">{selected.categoriaLabel}</Badge>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#9EA6B3]">
                  Terreno: {selected.terrenoDimensao} · Estilo: {selected.estilo}
                </span>
              </div>

              <h3
                id="project-modal-title"
                className="mt-4 font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold tracking-[-0.02em] text-[#DDE1E6] sm:text-3xl"
              >
                {selected.titulo}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#DDE1E6]/85 sm:text-base">
                {selected.resumo}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-[8px] bg-[#DDE1E6] p-5 text-[#20242B]">
                  <h4 className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.1em]">
                    Ambientes Previstos
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm">
                    {selected.ambientes.map((a) => (
                      <li key={a} className="border-b border-[#20242B]/10 pb-1.5 last:border-0">
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[8px] border border-[#343B47] bg-[#16191F] p-5">
                  <h4 className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.1em] text-[#FF7518]">
                    Materiais e Acabamentos
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-[#DDE1E6]/90">
                    {selected.materiaisPrincipais.map((m) => (
                      <li key={m} className="border-b border-[#343B47] pb-1.5 last:border-0">
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 rounded-[8px] border border-[#343B47] bg-[#292F38] p-5">
                <h4 className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.1em] text-[#DDE1E6]">
                  Destaques Técnicos na Plataforma
                </h4>
                <ul className="mt-3 space-y-1.5 text-sm text-[#DDE1E6]/85">
                  {selected.destaquesTecnicos.map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#343B47] pt-5">
                <p className="text-xs text-[#9EA6B3]">
                  Estudo de referência demonstrando o escopo alvo do Home Designer 3D.
                </p>
                <LinkButton href="/cadastro" variant="primary" size="md">
                  Criar projeto semelhante
                  <ArrowUpRight className="h-4 w-4" />
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
