"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Save,
  Download,
  Columns2,
  Square,
  Box,
  FolderOpen,
  Calculator,
  Camera,
  Sparkles,
  MonitorPlay,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { useProjectStore } from "@/store/useProjectStore";
import type { ViewMode } from "@/core/geometry/types";

interface StudioTopBarProps {
  onOpenProjects: () => void;
  onOpenBudget: () => void;
  onOpenExport: () => void;
  onOpenCapture: () => void;
  onOpenAi: () => void;
}

export function StudioTopBar({
  onOpenProjects,
  onOpenBudget,
  onOpenExport,
  onOpenCapture,
  onOpenAi,
}: StudioTopBarProps) {
  const project = useProjectStore((s) => s.project);
  const savedCount = useProjectStore((s) => s.savedProjects.length);
  const viewMode = useProjectStore((s) => s.viewMode);
  const canUndo = useProjectStore((s) => s.past.length > 0);
  const canRedo = useProjectStore((s) => s.future.length > 0);

  const setProjectName = useProjectStore((s) => s.setProjectName);
  const setViewMode = useProjectStore((s) => s.setViewMode);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const saveToLocalStorage = useProjectStore((s) => s.saveToLocalStorage);
  const togglePresentationMode = useProjectStore(
    (s) => s.togglePresentationMode
  );

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#343B47] bg-[#16191F] px-2.5 sm:px-4">
      <div className="flex items-center gap-2 min-w-0">
        <Link
          id="studio-back-home"
          href="/"
          title="Voltar para o site institucional"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] hover:bg-[#292F38]"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <div className="hidden lg:block">
          <BrandMark showWordmark={false} />
        </div>

        <button
          id="studio-open-projects-btn"
          type="button"
          onClick={onOpenProjects}
          title="Meus Projetos — criar novo, duplicar ou trocar"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[6px] border border-[#FF7518]/60 bg-[#20242B] px-2.5 text-xs font-semibold text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
        >
          <FolderOpen className="h-3.5 w-3.5 text-[#FF7518]" />
          <span className="hidden sm:inline">Projetos</span>
          <span className="rounded bg-[#16191F] px-1.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#FF7518]">
            {savedCount}
          </span>
        </button>

        <input
          id="studio-project-name"
          type="text"
          aria-label="Nome do projeto"
          value={project.name}
          onChange={(e) => setProjectName(e.target.value)}
          className="hidden md:block h-8 w-36 lg:w-48 truncate rounded-[6px] border border-transparent bg-transparent px-2 font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[#DDE1E6] hover:border-[#343B47] focus:border-[#FF7518] focus:bg-[#20242B] focus:outline-none"
        />
      </div>

      {/* Seletor de Modo de Visualização (2D / Dividido / 3D) */}
      <div
        role="group"
        aria-label="Modo de visualização do estúdio"
        className="flex items-center rounded-[6px] border border-[#343B47] bg-[#20242B] p-0.5"
      >
        {(
          [
            { id: "2d", label: "2D", icon: Square },
            { id: "split", label: "2D + 3D", icon: Columns2 },
            { id: "3d", label: "3D", icon: Box },
          ] as { id: ViewMode; label: string; icon: typeof Square }[]
        ).map((mode) => {
          const Icon = mode.icon;
          const active = viewMode === mode.id;
          return (
            <button
              key={mode.id}
              id={`studio-view-${mode.id}`}
              type="button"
              aria-pressed={active}
              onClick={() => setViewMode(mode.id)}
              className={`inline-flex h-7 items-center gap-1.5 rounded-[4px] px-2 sm:px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#FF7518] text-[#16191F] font-semibold"
                  : "text-[#DDE1E6] hover:bg-[#292F38]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{mode.label}</span>
            </button>
          );
        })}
      </div>

      {/* Ações Profissionais (Captura, IA, Orçamento, Apresentar, Exportar, Undo/Redo, Salvar) */}
      <div className="flex items-center gap-1.5">
        <button
          id="studio-open-capture-btn"
          type="button"
          onClick={onOpenCapture}
          title="Capturar ou fotografar ambiente real"
          className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#343B47] bg-[#20242B] px-2 sm:px-2.5 text-xs font-medium text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
        >
          <Camera className="h-3.5 w-3.5 text-[#FF7518]" />
          <span className="hidden xl:inline">Escanear</span>
        </button>

        <button
          id="studio-open-ai-btn"
          type="button"
          onClick={onOpenAi}
          title="Assistente de Arquitetura e Design (IA)"
          className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[#FF7518] px-2 sm:px-2.5 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden md:inline">IA</span>
        </button>

        <button
          id="studio-open-budget-btn"
          type="button"
          onClick={onOpenBudget}
          title="Orçamento e Lista de Materiais"
          className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#343B47] bg-[#20242B] px-2.5 text-xs font-medium text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
        >
          <Calculator className="h-3.5 w-3.5 text-[#FF7518]" />
          <span className="hidden xl:inline">Orçamento</span>
        </button>

        <button
          id="studio-presentation-btn"
          type="button"
          onClick={togglePresentationMode}
          title="Modo Apresentação em tela cheia para o cliente"
          className="hidden md:inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#343B47] bg-[#20242B] px-2.5 text-xs font-medium text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
        >
          <MonitorPlay className="h-3.5 w-3.5 text-[#FF7518]" />
          <span className="hidden 2xl:inline">Apresentar</span>
        </button>

        <button
          id="studio-open-export-btn"
          type="button"
          onClick={onOpenExport}
          title="Renderizar (PNG/JPG) e Exportar (GLB, OBJ, DXF, PDF)"
          className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#343B47] bg-[#20242B] px-2.5 text-xs font-medium text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-[#DDE1E6]" />
          <span className="hidden xl:inline">Exportar</span>
        </button>

        <div className="mx-0.5 hidden md:block h-5 w-px bg-[#343B47]" />

        <button
          id="studio-undo-btn"
          type="button"
          onClick={undo}
          disabled={!canUndo}
          title="Desfazer (Ctrl+Z)"
          className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] hover:bg-[#292F38] disabled:opacity-35 cursor-pointer"
        >
          <Undo2 className="h-4 w-4" />
        </button>

        <button
          id="studio-redo-btn"
          type="button"
          onClick={redo}
          disabled={!canRedo}
          title="Refazer (Ctrl+Y)"
          className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] hover:bg-[#292F38] disabled:opacity-35 cursor-pointer"
        >
          <Redo2 className="h-4 w-4" />
        </button>

        <button
          id="studio-save-btn"
          type="button"
          onClick={saveToLocalStorage}
          title="Salvar projeto localmente no navegador"
          className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[#DDE1E6] px-2.5 text-xs font-semibold text-[#20242B] hover:bg-[#EDF0F4] cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          <span className="hidden 2xl:inline">Salvar</span>
        </button>
      </div>
    </header>
  );
}
