"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  Armchair,
  LayoutGrid,
  PaintBucket,
  SlidersHorizontal,
  FolderOpen,
  Calculator,
  Download,
} from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import { FloorplanCanvas2D } from "@/features/editor-2d/FloorplanCanvas2D";
import { StudioTopBar } from "./StudioTopBar";
import { StudioLeftTools, type LeftDrawerTab } from "./StudioLeftTools";
import { StudioInspector } from "./StudioInspector";
import { ProjectsManagerModal } from "./ProjectsManagerModal";
import { BudgetModal } from "./BudgetModal";
import { ExportRenderModal } from "./ExportRenderModal";
import { RoomCaptureModal } from "@/features/room-capture/RoomCaptureModal";
import { AiAssistantModal } from "@/features/ai-assistant/AiAssistantModal";

const Scene3DCanvas = dynamic(
  () => import("@/features/editor-3d/Scene3DCanvas").then((m) => m.Scene3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#14181F] font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#9EA6B3]">
        Inicializando Motor 3D WebGL...
      </div>
    ),
  }
);

export function StudioWorkspace() {
  const viewMode = useProjectStore((s) => s.viewMode);
  const selected = useProjectStore((s) => s.selected);
  const presentationMode = useProjectStore((s) => s.presentationMode);
  const hydrateFromLocalStorage = useProjectStore(
    (s) => s.hydrateFromLocalStorage
  );

  const [projectsOpen, setProjectsOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  // Drawers responsivos para celular / tablet (< lg e < xl)
  const [mobileLeftTab, setMobileLeftTab] = useState<LeftDrawerTab | null>(null);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  useEffect(() => {
    hydrateFromLocalStorage();
  }, [hydrateFromLocalStorage]);

  // Atalhos de teclado CAD profissionais
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      const store = useProjectStore.getState();
      if (e.key === "Escape" && store.presentationMode) {
        store.togglePresentationMode();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) store.redo();
        else store.undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        store.redo();
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        store.deleteSelected();
        return;
      }

      switch (e.key.toLowerCase()) {
        case "v":
          store.setActiveTool("select");
          break;
        case "w":
          store.setActiveTool("wall");
          break;
        case "d":
          store.setActiveTool("door");
          break;
        case "j":
          store.setActiveTool("window");
          break;
        case "p":
          store.setActiveTool("pillar");
          break;
        case "e":
          store.setActiveTool("stair");
          break;
        case "m":
          store.setActiveTool("furniture");
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#20242B] text-[#DDE1E6]">
      {!presentationMode && (
        <StudioTopBar
          onOpenProjects={() => setProjectsOpen(true)}
          onOpenBudget={() => setBudgetOpen(true)}
          onOpenExport={() => setExportOpen(true)}
          onOpenCapture={() => setCaptureOpen(true)}
          onOpenAi={() => setAiOpen(true)}
        />
      )}

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {!presentationMode && (
          <StudioLeftTools
            mobileDrawerTab={mobileLeftTab}
            onSelectMobileTab={(tab) => {
              if (typeof window !== "undefined" && window.innerWidth < 1024) {
                setMobileInspectorOpen(false);
                setMobileLeftTab(tab);
              }
            }}
            onCloseMobileDrawer={() => setMobileLeftTab(null)}
          />
        )}

        {/* Área Principal Sincronizada 2D / Split / 3D */}
        <main className="flex flex-1 min-w-0 flex-col md:flex-row overflow-hidden">
          {!presentationMode && (viewMode === "2d" || viewMode === "split") && (
            <section
              aria-label="Editor de Planta Baixa 2D"
              className={`relative min-h-0 min-w-0 ${
                viewMode === "split"
                  ? "h-1/2 md:h-full md:w-1/2 border-b md:border-b-0 md:border-r border-[#343B47]"
                  : "h-full w-full"
              }`}
            >
              <FloorplanCanvas2D />
            </section>
          )}

          {(presentationMode || viewMode === "3d" || viewMode === "split") && (
            <section
              aria-label="Visualizador e Editor 3D"
              className={`relative min-h-0 min-w-0 ${
                !presentationMode && viewMode === "split"
                  ? "h-1/2 md:h-full md:w-1/2"
                  : "h-full w-full"
              }`}
            >
              <Scene3DCanvas />
            </section>
          )}
        </main>

        {!presentationMode && (
          <StudioInspector
            mobileOpen={mobileInspectorOpen}
            onCloseMobile={() => setMobileInspectorOpen(false)}
          />
        )}
      </div>

      {/* Barra Inferior Responsiva para Celular / Tablet (< xl) */}
      {!presentationMode && (
        <nav
          aria-label="Atalhos rápidos do estúdio"
          className="flex xl:hidden h-13 shrink-0 items-center justify-between border-t border-[#343B47] bg-[#16191F] px-1"
        >
        <button
          id="mobile-nav-catalog"
          type="button"
          onClick={() => {
            setMobileInspectorOpen(false);
            setMobileLeftTab("catalog");
          }}
          className="flex lg:hidden flex-1 flex-col items-center justify-center gap-0.5 rounded px-1 py-1 text-[9.5px] font-medium text-[#DDE1E6] hover:text-[#FF7518] cursor-pointer"
        >
          <Armchair className="h-4 w-4 text-[#FF7518]" />
          <span>Móveis</span>
        </button>

        <button
          id="mobile-nav-rooms"
          type="button"
          onClick={() => {
            setMobileInspectorOpen(false);
            setMobileLeftTab("rooms");
          }}
          className="flex lg:hidden flex-1 flex-col items-center justify-center gap-0.5 rounded px-1 py-1 text-[9.5px] font-medium text-[#DDE1E6] hover:text-[#FF7518] cursor-pointer"
        >
          <LayoutGrid className="h-4 w-4 text-[#FF7518]" />
          <span>Cômodos</span>
        </button>

        <button
          id="mobile-nav-materials"
          type="button"
          onClick={() => {
            setMobileInspectorOpen(false);
            setMobileLeftTab("materials");
          }}
          className="flex lg:hidden flex-1 flex-col items-center justify-center gap-0.5 rounded px-1 py-1 text-[9.5px] font-medium text-[#DDE1E6] hover:text-[#FF7518] cursor-pointer"
        >
          <PaintBucket className="h-4 w-4 text-[#DDE1E6]" />
          <span>Pisos</span>
        </button>

        <button
          id="mobile-nav-inspector"
          type="button"
          onClick={() => {
            setMobileLeftTab(null);
            setMobileInspectorOpen(true);
          }}
          className="relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded px-1 py-1 text-[9.5px] font-medium text-[#DDE1E6] hover:text-[#FF7518] cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#FF7518]" />
          <span>Editar</span>
          {selected && (
            <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-[#FF7518]" />
          )}
        </button>

        <button
          id="mobile-nav-projects"
          type="button"
          onClick={() => setProjectsOpen(true)}
          className="flex sm:hidden flex-1 flex-col items-center justify-center gap-0.5 rounded px-1 py-1 text-[9.5px] font-medium text-[#DDE1E6] hover:text-[#FF7518] cursor-pointer"
        >
          <FolderOpen className="h-4 w-4 text-[#DDE1E6]" />
          <span>Projetos</span>
        </button>

        <button
          id="mobile-nav-budget"
          type="button"
          onClick={() => setBudgetOpen(true)}
          className="flex sm:hidden flex-1 flex-col items-center justify-center gap-0.5 rounded px-1 py-1 text-[9.5px] font-medium text-[#DDE1E6] hover:text-[#FF7518] cursor-pointer"
        >
          <Calculator className="h-4 w-4 text-[#DDE1E6]" />
          <span>Orç.</span>
        </button>

        <button
          id="mobile-nav-export"
          type="button"
          onClick={() => setExportOpen(true)}
          className="flex sm:hidden flex-1 flex-col items-center justify-center gap-0.5 rounded px-1 py-1 text-[9.5px] font-medium text-[#DDE1E6] hover:text-[#FF7518] cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#DDE1E6]" />
          <span>Exportar</span>
        </button>
      </nav>
      )}

      {/* Modais Profissionais Integrados ao Studio */}
      <ProjectsManagerModal
        open={projectsOpen}
        onClose={() => setProjectsOpen(false)}
      />
      <BudgetModal open={budgetOpen} onClose={() => setBudgetOpen(false)} />
      <ExportRenderModal open={exportOpen} onClose={() => setExportOpen(false)} />
      <RoomCaptureModal open={captureOpen} onClose={() => setCaptureOpen(false)} />
      <AiAssistantModal open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
