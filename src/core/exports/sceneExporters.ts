"use client";

import type * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { OBJExporter } from "three/examples/jsm/exporters/OBJExporter.js";
import type { ProjectDocument } from "@/core/geometry/types";
import { calculateFloorMetrics, detectRooms } from "@/core/geometry/engine";
import { calculateFloorBudget, formatBRL } from "@/core/budget/calculator";

export function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exporta o grupo arquitetônico Three.js real em formato GLB binário (glTF 2.0)
 * e valida o magic header binário "glTF" (0x46546C67) antes de confirmar integridade.
 */
export async function exportSceneToGLB(
  group: THREE.Object3D
): Promise<{ blob: Blob; byteLength: number; headerValid: boolean }> {
  const exporter = new GLTFExporter();
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      group,
      (result) => {
        if (result instanceof ArrayBuffer) resolve(result);
        else reject(new Error("GLTFExporter não retornou buffer binário."));
      },
      (err) => reject(err),
      { binary: true }
    );
  });

  const view = new DataView(buffer);
  const magic = buffer.byteLength >= 4 ? view.getUint32(0, true) : 0;
  const headerValid = magic === 0x46546c67; // "glTF" em little-endian

  return {
    blob: new Blob([buffer], { type: "model/gltf-binary" }),
    byteLength: buffer.byteLength,
    headerValid,
  };
}

/**
 * Exporta o grupo arquitetônico Three.js real em formato Wavefront OBJ
 * e valida presença de vértices e faces.
 */
export function exportSceneToOBJ(group: THREE.Object3D): {
  blob: Blob;
  vertexCount: number;
  valid: boolean;
} {
  const exporter = new OBJExporter();
  const objText = exporter.parse(group);
  const vertexCount = (objText.match(/^v /gm) ?? []).length;
  return {
    blob: new Blob([objText], { type: "text/plain;charset=utf-8" }),
    vertexCount,
    valid: vertexCount > 0,
  };
}

/**
 * Captura imagem de alta definição diretamente do canvas WebGL 3D em PNG ou JPG.
 */
export function captureCanvasImage(
  canvas: HTMLCanvasElement,
  format: "png" | "jpg"
): { dataUrl: string; mime: string } {
  const mime = format === "png" ? "image/png" : "image/jpeg";
  const quality = format === "jpg" ? 0.94 : undefined;
  const dataUrl = canvas.toDataURL(mime, quality);
  return { dataUrl, mime };
}

/**
 * Gera relatório técnico imprimível (PDF via navegador / download HTML) contendo
 * Planta Baixa 2D, Renderização 3D, Ambientes, Medidas Reais e Orçamento Estimado.
 */
export function buildTechnicalReportHTML(
  project: ProjectDocument,
  planImage2D: string | null,
  renderImage3D: string | null
): string {
  const floor =
    project.floors.find((f) => f.id === project.activeFloorId) ??
    project.floors[0];
  const metrics = calculateFloorMetrics(floor);
  const rooms = detectRooms(floor.walls, floor.nodes);
  const budget = calculateFloorBudget(floor);

  const roomsRows = rooms
    .map(
      (r) =>
        `<tr><td>${r.label}</td><td>${r.areaM2.toFixed(2)} m²</td><td>${r.perimeterM.toFixed(2)} m</td></tr>`
    )
    .join("");

  const budgetRows = budget.lines
    .map(
      (l) =>
        `<tr><td>${l.description}</td><td>${l.roomName}</td><td>${l.quantity} ${l.unit}</td><td>${formatBRL(l.unitPriceBRL)}</td><td><strong>${formatBRL(l.totalBRL)}</strong></td><td>${l.origin.toUpperCase()}</td></tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Relatório Técnico — ${project.name} | Home Designer 3D</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; color: #20242B; background: #FFFFFF; margin: 32px; line-height: 1.5; }
    header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #FF7518; padding-bottom: 14px; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 22px; }
    .meta { font-family: monospace; font-size: 11px; color: #525B69; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 24px; }
    .card { border: 1px solid #CBD1D8; border-radius: 8px; padding: 14px; background: #F7F8FA; }
    .card img { width: 100%; height: 240px; object-fit: contain; background: #191D23; border-radius: 4px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0 24px; font-size: 12px; }
    th, td { border: 1px solid #CBD1D8; padding: 8px 10px; text-align: left; }
    th { background: #20242B; color: #DDE1E6; font-weight: 600; }
    .total-box { background: #20242B; color: #DDE1E6; padding: 16px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
    .disclaimer { margin-top: 24px; font-size: 11px; color: #525B69; border-left: 3px solid #FF7518; padding-left: 12px; }
    @media print { body { margin: 12mm; } }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="meta">HOME DESIGNER 3D · RELATÓRIO TÉCNICO E ORÇAMENTÁRIO</div>
      <h1>${project.name}</h1>
    </div>
    <div class="meta">Pavimento: ${floor.name} · Escala Interna: Metros (m)</div>
  </header>

  <div class="grid">
    <div class="card">
      <strong>Planta Baixa 2D</strong>
      ${planImage2D ? `<img src="${planImage2D}" alt="Planta Baixa 2D" />` : "<p>Vista 2D não capturada.</p>"}
    </div>
    <div class="card">
      <strong>Visualização 3D</strong>
      ${renderImage3D ? `<img src="${renderImage3D}" alt="Renderização 3D" />` : "<p>Vista 3D não capturada.</p>"}
    </div>
  </div>

  <h2>Resumo Dimensional do Pavimento</h2>
  <table>
    <thead><tr><th>Área Útil Total</th><th>Paredes (Comprimento)</th><th>Área Líquida Paredes</th><th>Portas / Janelas</th><th>Pilares / Móveis</th></tr></thead>
    <tbody>
      <tr>
        <td><strong>${metrics.totalFloorAreaM2.toFixed(2)} m²</strong></td>
        <td>${metrics.totalWallLengthM.toFixed(2)} m</td>
        <td>${metrics.netWallAreaM2.toFixed(2)} m²</td>
        <td>${metrics.doorCount} / ${metrics.windowCount}</td>
        <td>${metrics.pillarCount} / ${metrics.furnitureCount}</td>
      </tr>
    </tbody>
  </table>

  <h2>Ambientes Detectados</h2>
  <table>
    <thead><tr><th>Ambiente</th><th>Área (m²)</th><th>Perímetro (m)</th></tr></thead>
    <tbody>${roomsRows || "<tr><td colspan='3'>Nenhum ambiente fechado detectado.</td></tr>"}</tbody>
  </table>

  <h2>Lista de Materiais e Estimativa de Custos</h2>
  <table>
    <thead><tr><th>Descrição</th><th>Ambiente</th><th>Qtd.</th><th>Unitário</th><th>Subtotal</th><th>Origem</th></tr></thead>
    <tbody>${budgetRows}</tbody>
  </table>

  <div class="total-box">
    <div>
      <div class="meta" style="color:#DDE1E6">Calculado: ${formatBRL(budget.totalCalculatedBRL)} · Estimado: ${formatBRL(budget.totalEstimatedBRL)} · Manual: ${formatBRL(budget.totalManualBRL)}</div>
      <strong>Total Estimado do Pavimento</strong>
    </div>
    <div style="font-size:22px;font-weight:700;color:#FF7518">${formatBRL(budget.grandTotalBRL)}</div>
  </div>

  <div class="disclaimer">
    <strong>Aviso Técnico:</strong> Este relatório tem caráter de planejamento preliminar. Medidas estimadas, quantitativos automáticos e valores de referência não substituem levantamento técnico presencial, projeto executivo ou orçamento definitivo elaborado por profissional habilitado (CAU/CREA).
  </div>
</body>
</html>`;
}
