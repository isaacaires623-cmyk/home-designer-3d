"use client";

import { useState } from "react";
import { X, Camera, Download, FileCode2, FileText, Box, CheckCircle2, Info } from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import { getSceneRegistry } from "@/features/editor-3d/sceneBridge";
import {
  buildTechnicalReportHTML,
  captureCanvasImage,
  exportSceneToGLB,
  exportSceneToOBJ,
  triggerFileDownload,
} from "@/core/exports/sceneExporters";
import { generateFloorDXF, validateDXFContent } from "@/core/exports/dxfExporter";

interface ExportRenderModalProps {
  open: boolean;
  onClose: () => void;
}

export function ExportRenderModal({ open, onClose }: ExportRenderModalProps) {
  const project = useProjectStore((s) => s.project);
  const renders = useProjectStore((s) => s.renders);
  const addCapturedRender = useProjectStore((s) => s.addCapturedRender);

  const [exportLog, setExportLog] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [comparePos, setComparePos] = useState(50);

  if (!open) return null;

  const floor =
    project.floors.find((f) => f.id === project.activeFloorId) ??
    project.floors[0];
  const slug =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "home-designer-3d";

  const handleCaptureRender = (format: "png" | "jpg", downloadNow: boolean) => {
    const { canvas3D } = getSceneRegistry();
    if (!canvas3D) {
      setExportLog("Ative o modo 3D ou Dividido (2D + 3D) para capturar a cena 3D.");
      return;
    }
    const { dataUrl } = captureCanvasImage(canvas3D, format);
    const label = `Ângulo ${renders.length + 1} · Sol ${Math.floor(
      project.sunHour
    )}h`;
    addCapturedRender({
      id: `ren-${Date.now()}`,
      label,
      dataUrl,
      createdAt: new Date().toLocaleTimeString("pt-BR"),
      sunHour: project.sunHour,
    });

    if (downloadNow) {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${slug}-render.${format}`;
      a.click();
    }
    setExportLog(`Renderização capturada (${format.toUpperCase()}) e salva na galeria do projeto.`);
  };

  const handleExportGLB = async () => {
    const { exportGroup } = getSceneRegistry();
    if (!exportGroup) {
      setExportLog("Abra a visualização 3D ou Dividida para exportar o modelo GLB.");
      return;
    }
    setBusy(true);
    try {
      const { blob, byteLength, headerValid } = await exportSceneToGLB(exportGroup);
      triggerFileDownload(blob, `${slug}.glb`);
      setExportLog(
        `GLB exportado (${(byteLength / 1024).toFixed(1)} KB) · Integridade binária glTF: ${
          headerValid ? "APROVADA" : "INVÁLIDA"
        }.`
      );
    } catch {
      setExportLog("Erro ao serializar cena 3D para GLB.");
    } finally {
      setBusy(false);
    }
  };

  const handleExportOBJ = () => {
    const { exportGroup } = getSceneRegistry();
    if (!exportGroup) {
      setExportLog("Abra a visualização 3D ou Dividida para exportar OBJ.");
      return;
    }
    const { blob, vertexCount, valid } = exportSceneToOBJ(exportGroup);
    triggerFileDownload(blob, `${slug}.obj`);
    setExportLog(
      `OBJ exportado (${vertexCount.toLocaleString("pt-BR")} vértices) · Integridade: ${
        valid ? "APROVADA" : "FALHA"
      }.`
    );
  };

  const handleExportDXF = () => {
    const dxf = generateFloorDXF(floor);
    const check = validateDXFContent(dxf);
    triggerFileDownload(
      new Blob([dxf], { type: "application/dxf" }),
      `${slug}-planta-2d.dxf`
    );
    setExportLog(
      `DXF CAD exportado (${check.entityCount} entidades em metros) · Estrutura SECTION/EOF: ${
        check.valid ? "APROVADA" : "INVÁLIDA"
      }.`
    );
  };

  const handleOpenPdfReport = () => {
    const { canvas2D, canvas3D } = getSceneRegistry();
    const img2D = canvas2D ? canvas2D.toDataURL("image/png") : null;
    const img3D = canvas3D
      ? canvas3D.toDataURL("image/png")
      : renders[0]?.dataUrl ?? null;

    const html = buildTechnicalReportHTML(project, img2D, img3D);
    const reportWindow = window.open("", "_blank");
    if (reportWindow) {
      reportWindow.document.write(html);
      reportWindow.document.close();
      setTimeout(() => reportWindow.print(), 350);
      setExportLog("Relatório Técnico aberto para salvar como PDF (Imprimir → Salvar em PDF).");
    } else {
      triggerFileDownload(
        new Blob([html], { type: "text/html;charset=utf-8" }),
        `${slug}-relatorio-tecnico.html`
      );
      setExportLog("Relatório baixado em HTML pronto para impressão em PDF.");
    }
  };

  const latestRefPhoto = project.referenceCaptures?.[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191F]/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[12px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#343B47] bg-[#16191F] px-6 py-4">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.14em] text-[#FF7518]">
              Renderização & Exportação Verificada
            </p>
            <h2
              id="export-modal-title"
              className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-xl font-semibold"
            >
              Renderizar Imagens e Exportar Projeto
            </h2>
          </div>
          <button
            id="export-modal-close"
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de exportação"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {exportLog && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-[8px] border border-[#FF7518]/40 bg-[#16191F] px-4 py-3 text-xs text-[#DDE1E6]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF7518]" />
              <span>{exportLog}</span>
            </div>
          )}

          {/* 1. Renderização Fotográfica WebGL */}
          <div className="rounded-[10px] bg-[#DDE1E6] p-5 text-[#20242B]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold">
                  Captura de Renderização 3D (WebGL Alta Definição)
                </h3>
                <p className="mt-0.5 text-xs text-[#20242B]/75">
                  Posicione a câmera e o horário solar no 3D e capture ângulos para
                  comparar ou enviar ao cliente.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  id="export-capture-png"
                  type="button"
                  onClick={() => handleCaptureRender("png", true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[#FF7518] px-3.5 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Capturar PNG
                </button>
                <button
                  id="export-capture-jpg"
                  type="button"
                  onClick={() => handleCaptureRender("jpg", true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[#20242B] px-3.5 text-xs font-semibold text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar JPG
                </button>
              </div>
            </div>

            {renders.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {renders.map((r) => (
                  <div
                    key={r.id}
                    className="overflow-hidden rounded-[6px] border border-[#BCC3CE] bg-[#16191F]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.dataUrl}
                      alt={r.label}
                      className="h-28 w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-2.5 py-1.5 text-[10px] text-[#DDE1E6]">
                      <span>{r.label}</span>
                      <a
                        href={r.dataUrl}
                        download={`${slug}-${r.id}.png`}
                        className="text-[#FF7518] hover:underline"
                      >
                        Salvar
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Comparador Interativo Antes × Depois entre 2 renderizações */}
            {renders.length >= 2 && (
              <div className="mt-4 rounded-[8px] bg-[#20242B] p-3 text-[#DDE1E6]">
                <div className="flex items-center justify-between">
                  <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase text-[#FF7518]">
                    Comparador Interativo (Arraste para comparar)
                  </p>
                  <span className="font-mono text-[10px] text-[#9EA6B3]">
                    {renders[1].label} × {renders[0].label}
                  </span>
                </div>
                <div className="relative mt-2 h-48 w-full overflow-hidden rounded-[6px] border border-[#343B47] bg-[#16191F]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={renders[1].dataUrl}
                    alt={renders[1].label}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={renders[0].dataUrl}
                    alt={renders[0].label}
                    style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div
                    style={{ left: `${comparePos}%` }}
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#FF7518] shadow-[0_0_8px_#FF7518]"
                  />
                </div>
                <input
                  id="render-compare-slider"
                  type="range"
                  min={5}
                  max={95}
                  value={comparePos}
                  onChange={(e) => setComparePos(Number(e.target.value))}
                  className="mt-2 w-full accent-[#FF7518] cursor-ew-resize"
                />
              </div>
            )}

            {/* Comparador Foto Original vs Projeto 3D quando há captura */}
            {latestRefPhoto && renders[0] && (
              <div className="mt-4 rounded-[8px] bg-[#20242B] p-3 text-[#DDE1E6]">
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase text-[#FF7518]">
                  Comparação Antes (Foto Real) vs. Depois (Reforma 3D)
                </p>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={latestRefPhoto.imageDataUrl}
                      alt="Ambiente original fotografado"
                      className="h-36 w-full rounded object-cover"
                    />
                    <span className="mt-1 block text-[10px] text-[#9EA6B3]">
                      Original · {latestRefPhoto.roomLabel}
                    </span>
                  </div>
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={renders[0].dataUrl}
                      alt="Proposta 3D reformada"
                      className="h-36 w-full rounded object-cover"
                    />
                    <span className="mt-1 block text-[10px] text-[#9EA6B3]">
                      Proposta 3D · {renders[0].label}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2. Exportações Técnicas Verificadas */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              id="export-glb-btn"
              type="button"
              disabled={busy}
              onClick={handleExportGLB}
              className="flex items-start gap-3 rounded-[8px] border border-[#343B47] bg-[#16191F] p-4 text-left hover:border-[#FF7518] cursor-pointer"
            >
              <Box className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7518]" />
              <div>
                <p className="text-sm font-semibold text-[#DDE1E6]">
                  Exportar Modelo 3D (.GLB)
                </p>
                <p className="mt-0.5 text-xs text-[#9EA6B3]">
                  glTF 2.0 binário real gerado da cena Three.js com validação de
                  cabeçalho binário.
                </p>
              </div>
            </button>

            <button
              id="export-obj-btn"
              type="button"
              onClick={handleExportOBJ}
              className="flex items-start gap-3 rounded-[8px] border border-[#343B47] bg-[#16191F] p-4 text-left hover:border-[#FF7518] cursor-pointer"
            >
              <Box className="mt-0.5 h-5 w-5 shrink-0 text-[#DDE1E6]" />
              <div>
                <p className="text-sm font-semibold text-[#DDE1E6]">
                  Exportar Malha 3D (.OBJ)
                </p>
                <p className="mt-0.5 text-xs text-[#9EA6B3]">
                  Compatível com Blender, SketchUp, AutoCAD 3D e 3ds Max.
                </p>
              </div>
            </button>

            <button
              id="export-dxf-btn"
              type="button"
              onClick={handleExportDXF}
              className="flex items-start gap-3 rounded-[8px] border border-[#343B47] bg-[#16191F] p-4 text-left hover:border-[#FF7518] cursor-pointer"
            >
              <FileCode2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7518]" />
              <div>
                <p className="text-sm font-semibold text-[#DDE1E6]">
                  Exportar Planta CAD (.DXF)
                </p>
                <p className="mt-0.5 text-xs text-[#9EA6B3]">
                  Camadas técnicas WALLS, OPENINGS, PILLARS, FURNITURE e ROOMS em
                  metros reais.
                </p>
              </div>
            </button>

            <button
              id="export-pdf-btn"
              type="button"
              onClick={handleOpenPdfReport}
              className="flex items-start gap-3 rounded-[8px] border border-[#343B47] bg-[#16191F] p-4 text-left hover:border-[#FF7518] cursor-pointer"
            >
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#DDE1E6]" />
              <div>
                <p className="text-sm font-semibold text-[#DDE1E6]">
                  Relatório Completo (PDF)
                </p>
                <p className="mt-0.5 text-xs text-[#9EA6B3]">
                  Planta 2D + Render 3D + Ambientes + Lista de Materiais e
                  Orçamento.
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-start gap-2.5 rounded-[8px] border border-[#343B47] bg-[#16191F] p-3.5 text-xs text-[#9EA6B3]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#DDE1E6]" />
            <p>
              <strong>Transparência Técnica:</strong> Renderização Path-Tracing
              fotorrealista em nuvem (Cycles GPU) e exportação BIM <strong>.IFC</strong>{" "}
              estão fora da exportação local do navegador e dependem de infraestrutura
              dedicada nas etapas de nuvem.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
