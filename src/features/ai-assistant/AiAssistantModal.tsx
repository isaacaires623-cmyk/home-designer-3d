"use client";

import { useState, type FormEvent } from "react";
import { X, Sparkles, ShieldCheck, Check, Ban, Send } from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import { calculateFloorMetrics, detectRooms } from "@/core/geometry/engine";
import {
  buildLocalArchitecturalPlan,
  type AiPlanResponse,
  type FloorContextSummary,
} from "@/core/ai-ops/schema";

interface AiAssistantModalProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  "Decore minha sala em estilo moderno",
  "Crie uma cozinha planejada com ilha",
  "Troque o piso por madeira carvalho",
  "Melhore a iluminação noturna",
  "Adicione piscina e área gourmet",
  "Ative telhado duas águas na fachada",
];

export function AiAssistantModal({ open, onClose }: AiAssistantModalProps) {
  const project = useProjectStore((s) => s.project);
  const applyAiOperations = useProjectStore((s) => s.applyAiOperations);

  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<AiPlanResponse | null>(null);

  if (!open) return null;

  const floor =
    project.floors.find((f) => f.id === project.activeFloorId) ??
    project.floors[0];

  const handleRequestPlan = async (text: string) => {
    const clean = text.trim();
    if (clean.length < 3) return;
    setLoading(true);
    setError(null);
    setPlan(null);

    const metrics = calculateFloorMetrics(floor);
    const rooms = detectRooms(floor.walls, floor.nodes);
    const context: FloorContextSummary = {
      projectName: project.name,
      totalAreaM2: metrics.totalFloorAreaM2,
      rooms: rooms.map((r) => ({
        label: r.label,
        areaM2: r.areaM2,
        centroid: r.centroid,
      })),
      existingFurnitureCount: floor.furniture.length,
      floorMaterialId: floor.floorMaterialId,
      sunHour: project.sunHour,
    };

    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: clean, context }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.plan) {
          setPlan(data.plan as AiPlanResponse);
          return;
        }
      }

      // Fallback transparente em hospedagem estática (GitHub Pages)
      const staticPlan = buildLocalArchitecturalPlan(clean, context);
      setPlan({
        ...staticPlan,
        providerNote:
          "Motor Estruturado Local no navegador (hospedagem estática GitHub Pages — API externa de LLM requer servidor).",
      });
    } catch {
      const staticPlan = buildLocalArchitecturalPlan(clean, context);
      setPlan({
        ...staticPlan,
        providerNote:
          "Motor Estruturado Local no navegador (hospedagem estática GitHub Pages — API externa de LLM requer servidor).",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleRequestPlan(prompt);
  };

  const handleAccept = () => {
    if (!plan) return;
    applyAiOperations(plan.operations);
    setPlan(null);
    setPrompt("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191F]/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[12px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#343B47] bg-[#16191F] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#FF7518]" />
            <div>
              <h2
                id="ai-modal-title"
                className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold"
              >
                Assistente de Arquitetura e Design (IA Estruturada)
              </h2>
              <p className="text-[11px] text-[#9EA6B3]">
                Gera operações estruturadas com prévia obrigatória — nunca altera
                paredes ou medidas sem permissão.
              </p>
            </div>
          </div>
          <button
            id="ai-modal-close"
            type="button"
            onClick={onClose}
            aria-label="Fechar assistente de IA"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Sugestões rápidas */}
          <div>
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.1em] text-[#9EA6B3]">
              Comandos Sugeridos
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => {
                    setPrompt(qp);
                    void handleRequestPlan(qp);
                  }}
                  className="rounded-[6px] border border-[#343B47] bg-[#16191F] px-2.5 py-1.5 text-xs text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              id="ai-prompt-input"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex.: Decore minha sala em estilo industrial e melhore a iluminação noturna..."
              className="h-11 flex-1 rounded-[8px] border border-[#BCC3CE] bg-[#DDE1E6] px-3.5 text-sm text-[#20242B] placeholder:text-[#20242B]/55"
            />
            <button
              id="ai-prompt-submit"
              type="submit"
              disabled={loading || prompt.trim().length < 3}
              className="inline-flex h-11 items-center gap-1.5 rounded-[8px] bg-[#FF7518] px-4 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              {loading ? "Analisando..." : "Gerar Prévia"}
            </button>
          </form>

          {error && (
            <p className="rounded-[6px] bg-[#B92B2B]/20 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
              {error}
            </p>
          )}

          {/* Prévia Obrigatória das Alterações Estruturadas */}
          {plan && (
            <div className="space-y-4 rounded-[10px] bg-[#DDE1E6] p-5 text-[#20242B]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#20242B]/15 pb-3">
                <span className="inline-flex items-center gap-1.5 rounded bg-[#20242B] px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#DDE1E6]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF7518]" />
                  Guardrail Estrutural Ativo
                </span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase text-[#20242B]/70">
                  {plan.engine === "external_llm"
                    ? "LLM Externo"
                    : "Motor Estruturado Local"}
                </span>
              </div>

              <p className="text-sm font-medium">{plan.explanation}</p>
              <p className="text-[11px] text-[#20242B]/70">{plan.providerNote}</p>

              <div className="space-y-2">
                <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase text-[#20242B]/70">
                  Prévia das Operações ({plan.operations.length})
                </span>
                {plan.operations.map((op, i) => (
                  <div
                    key={`${op.type}-${i}`}
                    className="flex items-start justify-between gap-2 rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3 py-2 text-xs"
                  >
                    <span>{op.summary}</span>
                    <span className="shrink-0 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#20242B]/65">
                      {op.type}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  id="ai-reject-btn"
                  type="button"
                  onClick={() => setPlan(null)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-[#20242B]/30 px-3.5 text-xs font-semibold text-[#20242B] hover:bg-[#EDF0F4] cursor-pointer"
                >
                  <Ban className="h-3.5 w-3.5" />
                  Rejeitar
                </button>
                <button
                  id="ai-apply-btn"
                  type="button"
                  onClick={handleAccept}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[#FF7518] px-4 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  Aceitar e Aplicar no 2D/3D
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
