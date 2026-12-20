"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Layers, Box, ScanLine, FileSpreadsheet } from "lucide-react";
import { runViewTransition } from "@/lib/view-transition";
import { assetPath } from "@/lib/asset-path";

type PillarKey = "planta" | "visualizacao" | "captura_ia" | "orcamento";

interface PillarSpec {
  key: PillarKey;
  index: string;
  label: string;
  titulo: string;
  descricao: string;
  etapa: string;
  metricas: { rotulo: string; valor: string }[];
  pontos: string[];
  visualType: "svg_planta" | "foto_interiores" | "foto_fachada" | "especificacao";
}

const PILLARS: PillarSpec[] = [
  {
    key: "planta",
    index: "01",
    label: "Planta 2D & Núcleo Métrico",
    titulo: "Uma única fonte de verdade geométrica em metros reais",
    descricao:
      "Cada parede desenhada no editor 2D armazena nós topológicos, espessura, altura e conexões reais. Portas e janelas ficam vinculadas parametricamente às paredes, eliminando divergências entre planta, áreas e 3D.",
    etapa: "Etapas 3 e 4",
    metricas: [
      { rotulo: "Unidade interna", valor: "Metros (m)" },
      { rotulo: "Sincronização", valor: "2D ↔ 3D Real" },
      { rotulo: "Precisão de snap", valor: "0,01 m" },
    ],
    pontos: [
      "Grafo de paredes com junções limpas em L, T e X",
      "Aberturas com largura, altura e peitoril editáveis numericamente",
      "Detecção automática de cômodos, perímetros e áreas líquidas",
      "Histórico de comandos com desfazer/refazer determinístico",
    ],
    visualType: "svg_planta",
  },
  {
    key: "visualizacao",
    index: "02",
    label: "Interiores, 3D & Luz",
    titulo: "Modelos GLB reais, acabamentos PBR e iluminação dia/noite",
    descricao:
      "A cena tridimensional é construída em Three.js diretamente a partir da geometria do projeto. Aplique porcelanato, madeira, mármore ou marcenaria planejada e teste a luz solar por horário junto a luminárias artificiais.",
    etapa: "Etapas 5 e 6",
    metricas: [
      { rotulo: "Formato 3D", valor: "GLB / glTF 2.0" },
      { rotulo: "Categorias", valor: "12 Ambientes" },
      { rotulo: "Iluminação", valor: "Solar + Kelvin" },
    ],
    pontos: [
      "Biblioteca 3D real com controle de colisões (sem sprites 2D)",
      "Móveis planejados paramétricos com medidas ajustáveis",
      "Configuração de cor, rugosidade, brilho, reflexos e transparência",
      "Visualização orbital, superior, visão dividida e caminhada virtual",
    ],
    visualType: "foto_interiores",
  },
  {
    key: "captura_ia",
    index: "03",
    label: "Captura Real & IA",
    titulo: "Reconstrução editável e assistente com travas geométricas",
    descricao:
      "Capture ambientes reais pelo celular com calibração manual de medidas e utilize o assistente de IA para propor layouts, materiais e iluminação — sempre convertidos em operações estruturadas com prévia antes de aplicar.",
    etapa: "Etapas 7 e 8",
    metricas: [
      { rotulo: "Medidas", valor: "Origem Rastreada" },
      { rotulo: "IA Segura", valor: "Prévia + Diff" },
      { rotulo: "Saída", valor: "Modelo Editável" },
    ],
    pontos: [
      "Distinção clara entre medida estimada, sensor, manual e confirmada",
      "Prévia interativa para aceitar, rejeitar ou desfazer ações da IA",
      "Bloqueio contra alterações estruturais sem autorização expressa",
      "Comparação direta entre o ambiente fotografado e o projeto reformado",
    ],
    visualType: "foto_fachada",
  },
  {
    key: "orcamento",
    index: "04",
    label: "Orçamento & Exportação",
    titulo: "Quantitativos confiáveis e entrega profissional multiformato",
    descricao:
      "Transforme as áreas reais de pisos, paredes descontando vãos, esquadrias e móveis em listas de materiais e estimativas de custos por ambiente. Exporte documentação verificada para clientes e equipes técnicas.",
    etapa: "Etapas 9 e 10",
    metricas: [
      { rotulo: "Formatos", valor: "PDF · DXF · GLB" },
      { rotulo: "Quantitativos", valor: "Por Ambiente" },
      { rotulo: "Compartilhamento", valor: "Ver / Editar" },
    ],
    pontos: [
      "Desconto automático de portas e janelas no cálculo de alvenaria e tinta",
      "Cadastro de fornecedores, preços unitários e mão de obra",
      "Separação explícita entre valores calculados, estimados e manuais",
      "Pipeline de renderização dedicado separado da edição interativa",
    ],
    visualType: "especificacao",
  },
];

const TAB_ICONS: Record<PillarKey, typeof Layers> = {
  planta: Layers,
  visualizacao: Box,
  captura_ia: ScanLine,
  orcamento: FileSpreadsheet,
};

export function WorkflowTabs() {
  const [activeKey, setActiveKey] = useState<PillarKey>("planta");
  const active = PILLARS.find((p) => p.key === activeKey) ?? PILLARS[0];

  const handleSelect = (key: PillarKey) => {
    if (key === activeKey) return;
    runViewTransition(() => {
      setActiveKey(key);
    });
  };

  return (
    <div className="space-y-8">
      {/* Navegação dos Pilares */}
      <div
        role="tablist"
        aria-label="Fluxo de trabalho do Home Designer 3D"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
      >
        {PILLARS.map((pillar) => {
          const Icon = TAB_ICONS[pillar.key];
          const isSelected = pillar.key === activeKey;
          return (
            <button
              key={pillar.key}
              id={`workflow-tab-${pillar.key}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => handleSelect(pillar.key)}
              className={`flex items-center gap-3 rounded-[8px] px-4 py-3.5 text-left transition-colors cursor-pointer border ${
                isSelected
                  ? "bg-[#DDE1E6] text-[#20242B] border-[#DDE1E6]"
                  : "bg-[#292F38] text-[#DDE1E6] border-[#343B47] hover:bg-[#313844]"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] ${
                  isSelected
                    ? "bg-[#FF7518] text-[#16191F]"
                    : "bg-[#20242B] text-[#DDE1E6]"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span
                  className={`block font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.12em] ${
                    isSelected ? "text-[#20242B]/70" : "text-[#9EA6B3]"
                  }`}
                >
                  Pilar {pillar.index}
                </span>
                <span className="block truncate text-sm font-semibold">
                  {pillar.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Painel Ativo — Superfície Prata Neva (30% da identidade) + Visor Grafite */}
      <div
        role="tabpanel"
        aria-labelledby={`workflow-tab-${active.key}`}
        className="grid grid-cols-1 overflow-hidden rounded-[12px] border border-[#343B47] bg-[#DDE1E6] text-[#20242B] lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[#20242B]/15 pb-4">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[#20242B]/70">
                Pilar {active.index} · Arquitetura do Produto
              </span>
              <span className="rounded-[4px] bg-[#20242B] px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-medium text-[#DDE1E6]">
                {active.etapa}
              </span>
            </div>

            <h3 className="mt-6 font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold leading-tight tracking-[-0.02em] text-[#20242B] sm:text-3xl">
              {active.titulo}
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-[#20242B]/80 sm:text-base">
              {active.descricao}
            </p>

            <ul className="mt-6 space-y-2.5">
              {active.pontos.map((ponto) => (
                <li
                  key={ponto}
                  className="flex items-start gap-2.5 text-sm text-[#20242B]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#20242B] text-[#FF7518]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{ponto}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[#20242B]/15 pt-5">
            {active.metricas.map((m) => (
              <div key={m.rotulo}>
                <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.08em] text-[#20242B]/65">
                  {m.rotulo}
                </span>
                <span className="mt-1 block font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[#20242B] sm:text-base">
                  {m.valor}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Visor Técnico / Fotográfico à Direita */}
        <div className="relative min-h-[320px] bg-[#16191F] lg:col-span-6 lg:min-h-[440px]">
          {active.visualType === "svg_planta" && (
            <div className="flex h-full w-full flex-col justify-between p-6 sm:p-8">
              <div className="flex items-center justify-between font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.1em] text-[#9EA6B3]">
                <span>Esquema de Referência · Planta Baixa (Escala 1:100)</span>
                <span className="text-[#FF7518]">Pavimento Térreo</span>
              </div>

              {/* Diagrama vetorial técnico arquitetônico — claramente rotulado como esquema de referência */}
              <svg
                viewBox="0 0 520 300"
                className="my-4 h-auto w-full"
                role="img"
                aria-label="Diagrama arquitetônico esquemático ilustrando medidas em metros, paredes com espessura e áreas de cômodos"
              >
                {/* Cotas externas */}
                <line x1="60" y1="28" x2="460" y2="28" stroke="#9EA6B3" strokeWidth="1" />
                <line x1="60" y1="22" x2="60" y2="34" stroke="#FF7518" strokeWidth="1.5" />
                <line x1="460" y1="22" x2="460" y2="34" stroke="#FF7518" strokeWidth="1.5" />
                <text x="260" y="21" textAnchor="middle" fill="#DDE1E6" fontSize="11" fontFamily="monospace">
                  12,40 m
                </text>

                <line x1="34" y1="50" x2="34" y2="256" stroke="#9EA6B3" strokeWidth="1" />
                <line x1="28" y1="50" x2="40" y2="50" stroke="#FF7518" strokeWidth="1.5" />
                <line x1="28" y1="256" x2="40" y2="256" stroke="#FF7518" strokeWidth="1.5" />
                <text
                  x="22"
                  y="153"
                  textAnchor="middle"
                  fill="#DDE1E6"
                  fontSize="11"
                  fontFamily="monospace"
                  transform="rotate(-90 22 153)"
                >
                  7,80 m
                </text>

                {/* Paredes externas (espessura real representada) */}
                <rect
                  x="60"
                  y="50"
                  width="400"
                  height="206"
                  fill="#20242B"
                  stroke="#DDE1E6"
                  strokeWidth="6"
                />

                {/* Divisórias internas */}
                <line x1="270" y1="50" x2="270" y2="256" stroke="#DDE1E6" strokeWidth="4" />
                <line x1="270" y1="158" x2="460" y2="158" stroke="#DDE1E6" strokeWidth="4" />

                {/* Vãos de janela e porta em Laranja Incandescente */}
                <line x1="110" y1="50" x2="215" y2="50" stroke="#FF7518" strokeWidth="6" />
                <line x1="315" y1="50" x2="410" y2="50" stroke="#FF7518" strokeWidth="6" />
                <line x1="115" y1="256" x2="230" y2="256" stroke="#FF7518" strokeWidth="6" />
                <path
                  d="M 270 112 A 34 34 0 0 1 304 146"
                  fill="none"
                  stroke="#FF7518"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <line x1="270" y1="112" x2="270" y2="146" stroke="#16191F" strokeWidth="6" />

                {/* Rótulos de áreas reais */}
                <text x="165" y="145" textAnchor="middle" fill="#DDE1E6" fontSize="13" fontWeight="600" fontFamily="sans-serif">
                  LIVING INTEGRADO
                </text>
                <text x="165" y="165" textAnchor="middle" fill="#FF7518" fontSize="12" fontFamily="monospace">
                  48,20 m² · h = 3,20 m
                </text>

                <text x="365" y="102" textAnchor="middle" fill="#DDE1E6" fontSize="12" fontWeight="600" fontFamily="sans-serif">
                  COZINHA GOURMET
                </text>
                <text x="365" y="121" textAnchor="middle" fill="#9EA6B3" fontSize="11" fontFamily="monospace">
                  21,60 m²
                </text>

                <text x="365" y="205" textAnchor="middle" fill="#DDE1E6" fontSize="12" fontWeight="600" fontFamily="sans-serif">
                  SUÍTE MASTER
                </text>
                <text x="365" y="224" textAnchor="middle" fill="#9EA6B3" fontSize="11" fontFamily="monospace">
                  19,40 m²
                </text>
              </svg>

              <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#9EA6B3]">
                * Diagrama ilustrativo da arquitetura de dados. O editor 2D interativo em Konva.js será entregue na Etapa 3.
              </p>
            </div>
          )}

          {active.visualType === "foto_interiores" && (
            <div className="relative h-full w-full min-h-[340px]">
              <Image
                src={assetPath("/assets/showcase-kitchen-gourmet.jpg")}
                alt="Exemplo de cozinha integrada com área gourmet utilizando acabamento grafite e quartzito prata"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#16191F] via-[#16191F]/70 to-transparent p-6">
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#DDE1E6]">
                  Referência de Acabamentos: Quartzito Prata + Laca Grafite Fosca + LED 3000K
                </p>
              </div>
            </div>
          )}

          {active.visualType === "foto_fachada" && (
            <div className="relative h-full w-full min-h-[340px]">
              <Image
                src={assetPath("/assets/showcase-facade-pool.jpg")}
                alt="Fachada contemporânea em balanço com estudo luminotécnico noturno e piscina"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#16191F] via-[#16191F]/75 to-transparent p-6">
                <div className="flex flex-wrap gap-2 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase">
                  <span className="rounded bg-[#20242B]/90 px-2 py-1 text-[#DDE1E6] border border-[#343B47]">
                    Estimada por Imagem
                  </span>
                  <span className="rounded bg-[#20242B]/90 px-2 py-1 text-[#DDE1E6] border border-[#343B47]">
                    Manual Calibrada
                  </span>
                  <span className="rounded bg-[#FF7518] px-2 py-1 text-[#16191F] font-semibold">
                    Confirmada pelo Usuário
                  </span>
                </div>
              </div>
            </div>
          )}

          {active.visualType === "especificacao" && (
            <div className="flex h-full flex-col justify-between p-6 sm:p-8 text-[#DDE1E6]">
              <div className="flex items-center justify-between border-b border-[#343B47] pb-4">
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.1em] text-[#9EA6B3]">
                  Estrutura de Quantitativo Automático
                </span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#FF7518]">
                  Exemplo de Relatório
                </span>
              </div>

              <div className="my-6 space-y-3 font-[family-name:var(--font-jetbrains-mono)] text-xs">
                {[
                  {
                    item: "Porcelanato Piso Living",
                    qtd: "58,40 m² (+10% perda)",
                    origem: "Calculado",
                  },
                  {
                    item: "Pintura Paredes (desc. vãos)",
                    qtd: "142,80 m² (2 demãos)",
                    origem: "Calculado",
                  },
                  {
                    item: "Esquadria Alumínio Vidro 4,20×2,60m",
                    qtd: "2 unidades",
                    origem: "Confirmado",
                  },
                  {
                    item: "Mão de Obra Assentamento",
                    qtd: "R$ 95,00 / m²",
                    origem: "Informado",
                  },
                ].map((row) => (
                  <div
                    key={row.item}
                    className="flex items-center justify-between gap-4 rounded-[6px] border border-[#343B47] bg-[#20242B] px-4 py-3"
                  >
                    <div>
                      <p className="font-sans text-sm font-medium text-[#DDE1E6]">
                        {row.item}
                      </p>
                      <p className="mt-0.5 text-[#9EA6B3]">{row.qtd}</p>
                    </div>
                    <span className="shrink-0 rounded-[4px] bg-[#292F38] px-2 py-1 text-[10px] uppercase text-[#FF7518] border border-[#343B47]">
                      {row.origem}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-xs leading-relaxed text-[#9EA6B3]">
                Estimativas quantitativas auxiliam o planejamento financeiro e não
                substituem orçamento executivo definitivo de obra.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
