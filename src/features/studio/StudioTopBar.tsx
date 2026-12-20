"use client";

import { useState } from "react";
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
  X,
  Calculator,
  Camera,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { useProjectStore } from "@/store/useProjectStore";
import { PROJECT_TEMPLATES } from "@/core/project/templates";
import type { ViewMode } from "@/core/geometry/types";

interface StudioTopBarProps {
  onOpenBudget: () => void;
  onOpenExport: () => void;
  onOpenCapture: () => void;
  onOpenAi: () => void;
}

export function StudioTopBar({
  onOpenBudget,
  onOpenExport,
  onOpenCapture,
  onOpenAi,
}: StudioTopBarProps) {
  const project = useProjectStore((s) => s.project);
  const viewMode = useProjectStore((s) => s.viewMode);
  const canUndo = useProjectStore((s) => s.past.length > 0);
  const canRedo = useProjectStore((s) => s.future.length > 0);

  const setProjectName = useProjectStore((s) => s.setProjectName);
  const setViewMode = useProjectStore((s) => s.setViewMode);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const saveToLocalStorage = useProjectStore((s) => s.saveToLocalStorage);
  const loadProject = useProjectStore((s) => s.loadProject);

  const [templatesOpen, setTemplatesOpen] = useState(false);

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#343B47] bg-[#16191F] px-3 sm:px-4">
        <div className="flex items-center gap-2.5 min-w-0">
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

          <input
            id="studio-project-name"
            type="text"
            aria-label="Nome do projeto"
            value={project.name}
            onChange={(e) => setProjectName(e.target.value)}
            className="h-8 w-36 sm:w-52 truncate rounded-[6px] border border-transparent bg-transparent px-2 font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-[#DDE1E6] hover:border-[#343B47] focus:border-[#FF7518] focus:bg-[#20242B] focus:outline-none"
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
                className={`inline-flex h-7 items-center gap-1.5 rounded-[4px] px-2.5 text-xs font-medium transition-colors cursor-pointer ${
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

        {/* Ações Profissionais (Captura, IA, Orçamento, Exportar, Undo/Redo, Modelos, Salvar) */}
        <div className="flex items-center gap-1.5">
          <button
            id="studio-open-capture-btn"
            type="button"
            onClick={onOpenCapture}
            title="Capturar ou fotografar ambiente real"
            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#343B47] bg-[#20242B] px-2.5 text-xs font-medium text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5 text-[#FF7518]" />
            <span className="hidden xl:inline">Escanear</span>
          </button>

          <button
            id="studio-open-ai-btn"
            type="button"
            onClick={onOpenAi}
            title="Assistente de Arquitetura e Design (IA)"
            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[#FF7518] px-2.5 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden md:inline">IA</span>
          </button>

          <button
            id="studio-open-budget-btn"
            type="button"
            onClick={onOpenBudget}
            title="Orçamento e Lista de Materiais"
            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#343B47] bg-[#20242B] px-2.5 text-xs font-medium text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
          >
            <Calculator className="h-3.5 w-3.5 text-[#FF7518]" />
            <span className="hidden xl:inline">Orçamento</span>
          </button>

          <button
            id="studio-open-export-btn"
            type="button"
            onClick={onOpenExport}
            title="Renderizar (PNG/JPG) e Exportar (GLB, OBJ, DXF, PDF)"
            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#343B47] bg-[#20242B] px-2.5 text-xs font-medium text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#DDE1E6]" />
            <span className="hidden xl:inline">Exportar</span>
          </button>

          <div className="mx-0.5 hidden sm:block h-5 w-px bg-[#343B47]" />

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
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] hover:bg-[#292F38] disabled:opacity-35 cursor-pointer"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <button
            id="studio-templates-btn"
            type="button"
            onClick={() => setTemplatesOpen(true)}
            title="Trocar modelo ou novo projeto"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#FF7518]" />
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

      {/* Modal de Modelos / Novo Projeto */}
      {templatesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="templates-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191F]/80 p-4 backdrop-blur-sm"
          onClick={() => setTemplatesOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-[12px] border border-[#343B47] bg-[#20242B] p-6 text-[#DDE1E6] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#343B47] pb-4">
              <div>
                <h2
                  id="templates-modal-title"
                  className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold"
                >
                  Iniciar ou Trocar Projeto
                </h2>
                <p className="mt-1 text-xs text-[#9EA6B3]">
                  Escolha um modelo pronto, comece uma planta em branco ou use
                  Escanear para reconstruir um cômodo real.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTemplatesOpen(false)}
                aria-label="Fechar janela de modelos"
                className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PROJECT_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  id={`template-pick-${tpl.id}`}
                  type="button"
                  onClick={() => {
                    loadProject(tpl.build());
                    setTemplatesOpen(false);
                  }}
                  className="flex flex-col justify-between rounded-[8px] border border-[#343B47] bg-[#DDE1E6] p-4 text-left text-[#20242B] transition-transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <div>
                    <span className="inline-block rounded bg-[#20242B] px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-medium text-[#FF7518]">
                      {tpl.areaHint}
                    </span>
                    <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-base font-semibold">
                      {tpl.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#20242B]/75">
                      {tpl.subtitle}
                    </p>
                  </div>
                  <span className="mt-4 block text-xs font-semibold text-[#FF7518]">
                    Abrir no Studio →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
