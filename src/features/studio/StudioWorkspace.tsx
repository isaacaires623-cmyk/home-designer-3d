"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useProjectStore } from "@/store/useProjectStore";
import { FloorplanCanvas2D } from "@/features/editor-2d/FloorplanCanvas2D";
import { StudioTopBar } from "./StudioTopBar";
import { StudioLeftTools } from "./StudioLeftTools";
import { StudioInspector } from "./StudioInspector";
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
  const hydrateFromLocalStorage = useProjectStore(
    (s) => s.hydrateFromLocalStorage
  );

  const [budgetOpen, setBudgetOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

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
      <StudioTopBar
        onOpenBudget={() => setBudgetOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onOpenCapture={() => setCaptureOpen(true)}
        onOpenAi={() => setAiOpen(true)}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <StudioLeftTools />

        {/* Área Principal Sincronizada 2D / Split / 3D */}
        <main className="flex flex-1 min-w-0 flex-col md:flex-row overflow-hidden">
          {(viewMode === "2d" || viewMode === "split") && (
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

          {(viewMode === "3d" || viewMode === "split") && (
            <section
              aria-label="Visualizador e Editor 3D"
              className={`relative min-h-0 min-w-0 ${
                viewMode === "split"
                  ? "h-1/2 md:h-full md:w-1/2"
                  : "h-full w-full"
              }`}
            >
              <Scene3DCanvas />
            </section>
          )}
        </main>

        <StudioInspector />
      </div>

      {/* Modais Profissionais Integrados ao Studio */}
      <BudgetModal open={budgetOpen} onClose={() => setBudgetOpen(false)} />
      <ExportRenderModal open={exportOpen} onClose={() => setExportOpen(false)} />
      <RoomCaptureModal open={captureOpen} onClose={() => setCaptureOpen(false)} />
      <AiAssistantModal open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
