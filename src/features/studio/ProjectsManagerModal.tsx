"use client";

import { useState } from "react";
import {
  X,
  Plus,
  FolderOpen,
  Copy,
  Trash2,
  Home,
  LayoutGrid,
  FilePlus2,
  Waves,
  CheckCircle2,
} from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import { calculateFloorMetrics } from "@/core/geometry/engine";

interface ProjectsManagerModalProps {
  open: boolean;
  onClose: () => void;
}

type CreationMode = "custom_house" | "blank" | "apartamento" | "casa-piscina";

export function ProjectsManagerModal({ open, onClose }: ProjectsManagerModalProps) {
  const project = useProjectStore((s) => s.project);
  const savedProjects = useProjectStore((s) => s.savedProjects);
  const createNewProject = useProjectStore((s) => s.createNewProject);
  const openSavedProject = useProjectStore((s) => s.openSavedProject);
  const duplicateSavedProject = useProjectStore((s) => s.duplicateSavedProject);
  const deleteSavedProject = useProjectStore((s) => s.deleteSavedProject);

  const [tab, setTab] = useState<"create" | "list">("create");
  const [newName, setNewName] = useState("Nova Residência");
  const [mode, setMode] = useState<CreationMode>("custom_house");
  const [widthM, setWidthM] = useState(10);
  const [depthM, setDepthM] = useState(8);

  if (!open) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createNewProject({
      name: newName.trim() || "Novo Projeto",
      mode,
      widthM,
      depthM,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="projects-manager-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191F]/80 p-3 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[12px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-[#343B47] bg-[#16191F] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="h-5 w-5 text-[#FF7518]" />
            <div>
              <h2
                id="projects-manager-title"
                className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold"
              >
                Meus Projetos
              </h2>
              <p className="text-[11px] text-[#9EA6B3]">
                Crie novos projetos do zero, defina medidas iniciais ou alterne
                entre projetos salvos neste navegador.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar gerenciador de projetos"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Abas */}
        <div className="flex gap-1 border-b border-[#343B47] bg-[#1A1E24] px-5 pt-2.5">
          <button
            id="projects-tab-create"
            type="button"
            onClick={() => setTab("create")}
            className={`inline-flex items-center gap-1.5 rounded-t-[6px] px-4 py-2 text-xs font-semibold cursor-pointer border-b-2 ${
              tab === "create"
                ? "border-[#FF7518] bg-[#20242B] text-[#FF7518]"
                : "border-transparent text-[#9EA6B3] hover:text-[#DDE1E6]"
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Criar Novo Projeto
          </button>
          <button
            id="projects-tab-list"
            type="button"
            onClick={() => setTab("list")}
            className={`inline-flex items-center gap-1.5 rounded-t-[6px] px-4 py-2 text-xs font-semibold cursor-pointer border-b-2 ${
              tab === "list"
                ? "border-[#FF7518] bg-[#20242B] text-[#FF7518]"
                : "border-transparent text-[#9EA6B3] hover:text-[#DDE1E6]"
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Projetos Salvos ({savedProjects.length})
          </button>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === "create" ? (
            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label
                  htmlFor="new-project-name-input"
                  className="block font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#DDE1E6]"
                >
                  Nome do Novo Projeto
                </label>
                <input
                  id="new-project-name-input"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex.: Casa Térrea 3 Quartos"
                  className="mt-1.5 h-10 w-full rounded-[6px] border border-[#343B47] bg-[#DDE1E6] px-3 text-sm font-medium text-[#20242B] focus:border-[#FF7518] focus:outline-none"
                />
              </div>

              <div>
                <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#DDE1E6]">
                  Como deseja começar?
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      {
                        id: "custom_house",
                        title: "Casa Rápida por Medidas",
                        desc: "Gera automaticamente o perímetro com paredes, porta, janelas e piso nas medidas exatas que você informar.",
                        badge: `${widthM} × ${depthM} m`,
                        icon: Home,
                      },
                      {
                        id: "blank",
                        title: "Projeto 100% em Branco",
                        desc: "Terreno livre para desenhar paredes manualmente ou montar encaixando blocos de cômodos prontos.",
                        badge: "Zero paredes",
                        icon: FilePlus2,
                      },
                      {
                        id: "apartamento",
                        title: "Modelo · Apartamento Contemporâneo",
                        desc: "Planta pronta com sala de estar, cozinha integrada, quarto e área de serviço mobiliados.",
                        badge: "~78 m²",
                        icon: LayoutGrid,
                      },
                      {
                        id: "casa-piscina",
                        title: "Modelo · Casa com Piscina & Gourmet",
                        desc: "Residência térrea completa com área externa, piscina 3D, espreguiçadeiras e paisagismo.",
                        badge: "~96 m²",
                        icon: Waves,
                      },
                    ] as {
                      id: CreationMode;
                      title: string;
                      desc: string;
                      badge: string;
                      icon: typeof Home;
                    }[]
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = mode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        id={`project-mode-${opt.id}`}
                        type="button"
                        onClick={() => setMode(opt.id)}
                        className={`flex flex-col justify-between rounded-[8px] border p-3.5 text-left transition-all cursor-pointer ${
                          active
                            ? "border-[#FF7518] bg-[#292F38] ring-1 ring-[#FF7518]"
                            : "border-[#343B47] bg-[#16191F]/80 hover:border-[#9EA6B3]"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <Icon
                              className={`h-4 w-4 ${
                                active ? "text-[#FF7518]" : "text-[#9EA6B3]"
                              }`}
                            />
                            <span className="rounded bg-[#20242B] px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-medium text-[#FF7518]">
                              {opt.badge}
                            </span>
                          </div>
                          <h3 className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[#DDE1E6]">
                            {opt.title}
                          </h3>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-[#9EA6B3]">
                            {opt.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {mode === "custom_house" && (
                <div className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#343B47] bg-[#16191F] p-3.5">
                  <div>
                    <label
                      htmlFor="custom-house-width"
                      className="block text-[11px] font-semibold text-[#DDE1E6]"
                    >
                      Largura (m)
                    </label>
                    <input
                      id="custom-house-width"
                      type="number"
                      min={3}
                      max={28}
                      step={0.5}
                      value={widthM}
                      onChange={(e) =>
                        setWidthM(Math.max(3, parseFloat(e.target.value) || 8))
                      }
                      className="mt-1 h-9 w-full rounded-[6px] border border-[#343B47] bg-[#DDE1E6] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-sm text-[#20242B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-house-depth"
                      className="block text-[11px] font-semibold text-[#DDE1E6]"
                    >
                      Profundidade (m)
                    </label>
                    <input
                      id="custom-house-depth"
                      type="number"
                      min={3}
                      max={28}
                      step={0.5}
                      value={depthM}
                      onChange={(e) =>
                        setDepthM(Math.max(3, parseFloat(e.target.value) || 6))
                      }
                      className="mt-1 h-9 w-full rounded-[6px] border border-[#343B47] bg-[#DDE1E6] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-sm text-[#20242B]"
                    />
                  </div>
                  <p className="col-span-2 font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#9EA6B3]">
                    Área inicial estimada:{" "}
                    <strong className="text-[#FF7518]">
                      {(widthM * depthM).toFixed(1).replace(".", ",")} m²
                    </strong>{" "}
                    — depois você pode dividir com paredes internas ou adicionar
                    novos cômodos.
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[6px] border border-[#343B47] bg-[#20242B] px-4 py-2 text-xs font-medium text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  id="create-new-project-submit"
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#FF7518] px-5 py-2 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Criar e Abrir no Studio
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-2.5">
              {savedProjects.map((item) => {
                const isCurrent = item.id === project.id;
                const activeFl = item.floors[0];
                const metrics = activeFl ? calculateFloorMetrics(activeFl) : null;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-[8px] border p-3.5 ${
                      isCurrent
                        ? "border-[#FF7518] bg-[#292F38]"
                        : "border-[#343B47] bg-[#16191F]/80"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[#DDE1E6]">
                          {item.name}
                        </h3>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#FF7518] px-1.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold text-[#16191F]">
                            <CheckCircle2 className="h-3 w-3" />
                            Aberto
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#9EA6B3]">
                        {metrics
                          ? `${metrics.totalFloorAreaM2.toFixed(1).replace(".", ",")} m² · ${metrics.roomCount} cômodo(s) · ${metrics.furnitureCount} móveis`
                          : "Sem pavimentos"}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => {
                            openSavedProject(item.id);
                            onClose();
                          }}
                          className="rounded-[6px] bg-[#FF7518] px-3 py-1.5 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
                        >
                          Abrir
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => duplicateSavedProject(item.id)}
                        title="Duplicar projeto"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {savedProjects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteSavedProject(item.id)}
                          title="Excluir projeto"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] hover:border-[#B92B2B] hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              <p className="pt-2 font-[family-name:var(--font-jetbrains-mono)] text-[10.5px] text-[#9EA6B3]">
                Os projetos ficam salvos localmente neste navegador
                (localStorage). Sincronização em nuvem será ativada na etapa de
                banco de dados.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
