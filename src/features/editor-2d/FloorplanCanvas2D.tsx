"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ZoomIn, ZoomOut, Maximize2, Magnet, Compass } from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import {
  checkFurnitureCollision,
  computeRoomSnapDelta,
  computeSmartGuidesAndDistances,
  detectRooms,
  distance2D,
  findNearestWall,
  getWallEndpoints,
  pointInPolygon,
  snapPoint,
  wallAngle,
  wallCorners2D,
  wallLength,
  type SmartGuideLine,
} from "@/core/geometry/engine";
import type { Vec2 } from "@/core/geometry/types";
import { getCatalogItemById } from "@/core/catalog/furniture";
import { registerCanvas2D } from "@/features/editor-3d/sceneBridge";

interface Camera2D {
  /** Pixels por metro */
  scale: number;
  offsetX: number;
  offsetY: number;
}

export function FloorplanCanvas2D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const project = useProjectStore((s) => s.project);
  const activeTool = useProjectStore((s) => s.activeTool);
  const selected = useProjectStore((s) => s.selected);
  const placingCatalogId = useProjectStore((s) => s.placingCatalogId);
  const gridStep = useProjectStore((s) => s.gridStep);
  const enableGridSnap = useProjectStore((s) => s.enableGridSnap);
  const enableOrthoSnap = useProjectStore((s) => s.enableOrthoSnap);
  const showDimensions = useProjectStore((s) => s.showDimensions);
  const blueprintCalibrationMode = useProjectStore(
    (s) => s.blueprintCalibrationMode
  );

  const setSelected = useProjectStore((s) => s.setSelected);
  const addWallSegment = useProjectStore((s) => s.addWallSegment);
  const moveNode = useProjectStore((s) => s.moveNode);
  const moveRoom = useProjectStore((s) => s.moveRoom);
  const addOpeningOnWall = useProjectStore((s) => s.addOpeningOnWall);
  const addPillarAt = useProjectStore((s) => s.addPillarAt);
  const addStairAt = useProjectStore((s) => s.addStairAt);
  const moveStair = useProjectStore((s) => s.moveStair);
  const addFurnitureAt = useProjectStore((s) => s.addFurnitureAt);
  const moveFurniture = useProjectStore((s) => s.moveFurniture);
  const toggleGridSnap = useProjectStore((s) => s.toggleGridSnap);
  const toggleOrthoSnap = useProjectStore((s) => s.toggleOrthoSnap);
  const setBlueprintCalibrationMode = useProjectStore(
    (s) => s.setBlueprintCalibrationMode
  );
  const updateBlueprintOverlay = useProjectStore(
    (s) => s.updateBlueprintOverlay
  );
  const setStatusMessage = useProjectStore((s) => s.setStatusMessage);

  const floor = useMemo(
    () =>
      project.floors.find((f) => f.id === project.activeFloorId) ??
      project.floors[0],
    [project.floors, project.activeFloorId]
  );

  const rooms = useMemo(
    () => (floor ? detectRooms(floor.walls, floor.nodes) : []),
    [floor]
  );

  const [size, setSize] = useState({ width: 800, height: 600 });
  const [cam, setCam] = useState<Camera2D>({
    scale: 36,
    offsetX: 0,
    offsetY: 0,
  });

  // Estado transitório de desenho / arraste / guias / calibração de planta guia
  const [drawStart, setDrawStart] = useState<{
    point: Vec2;
    nodeId: string | null;
  } | null>(null);
  const [cursorWorld, setCursorWorld] = useState<Vec2 | null>(null);
  const [snappedCursor, setSnappedCursor] = useState<{
    point: Vec2;
    nodeId: string | null;
    isOrtho: boolean;
  } | null>(null);
  const [smartGuides, setSmartGuides] = useState<SmartGuideLine[]>([]);
  const [calibPoints, setCalibPoints] = useState<Vec2[]>([]);
  const [calibRealMeters, setCalibRealMeters] = useState("4.0");
  const [loadedBlueprint, setLoadedBlueprint] = useState<{
    url: string;
    img: HTMLImageElement;
  } | null>(null);

  useEffect(() => {
    const url = project.blueprint?.dataUrl;
    if (!url) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoadedBlueprint({ url, img });
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [project.blueprint?.dataUrl]);

  const blueprintImg =
    project.blueprint?.dataUrl &&
    loadedBlueprint?.url === project.blueprint.dataUrl
      ? loadedBlueprint.img
      : null;

  const panRef = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    startOffsetX: number;
    startOffsetY: number;
  }>({
    active: false,
    startClientX: 0,
    startClientY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
  });

  const dragEntityRef = useRef<
    | { kind: "node"; id: string; moved: boolean }
    | { kind: "furniture"; id: string; dx: number; dz: number; moved: boolean }
    | { kind: "stair"; id: string; dx: number; dz: number; moved: boolean }
    | { kind: "room"; id: string; lastX: number; lastZ: number; moved: boolean }
    | null
  >(null);

  // Mede o container responsivamente
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 10 && rect.height > 10) {
        setSize({ width: rect.width, height: rect.height });
      }
    });
    ro.observe(el);
    registerCanvas2D(canvasRef.current);
    return () => {
      ro.disconnect();
      registerCanvas2D(null);
    };
  }, []);

  // Cancela cadeia de paredes com Esc ou troca de ferramenta
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawStart(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeDrawStart = activeTool === "wall" ? drawStart : null;

  const worldToScreen = useCallback(
    (pt: Vec2): { sx: number; sy: number } => ({
      sx: size.width / 2 + cam.offsetX + pt.x * cam.scale,
      sy: size.height / 2 + cam.offsetY + pt.z * cam.scale,
    }),
    [size.width, size.height, cam.offsetX, cam.offsetY, cam.scale]
  );

  const screenToWorld = useCallback(
    (sx: number, sy: number): Vec2 => ({
      x: (sx - size.width / 2 - cam.offsetX) / cam.scale,
      z: (sy - size.height / 2 - cam.offsetY) / cam.scale,
    }),
    [size.width, size.height, cam.offsetX, cam.offsetY, cam.scale]
  );

  // Renderização Canvas 2D HiDPI
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !floor) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Fundo Grafite Noturno
    ctx.fillStyle = "#191D23";
    ctx.fillRect(0, 0, size.width, size.height);

    // 2. Grade métrica (0.25m e 1.0m)
    const minW = screenToWorld(0, 0);
    const maxW = screenToWorld(size.width, size.height);

    const drawGridLines = (step: number, stroke: string, lineWidth: number) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      const startX = Math.floor(minW.x / step) * step;
      const endX = Math.ceil(maxW.x / step) * step;
      for (let x = startX; x <= endX; x += step) {
        const { sx } = worldToScreen({ x, z: 0 });
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, size.height);
      }
      const startZ = Math.floor(minW.z / step) * step;
      const endZ = Math.ceil(maxW.z / step) * step;
      for (let z = startZ; z <= endZ; z += step) {
        const { sy } = worldToScreen({ x: 0, z });
        ctx.moveTo(0, sy);
        ctx.lineTo(size.width, sy);
      }
      ctx.stroke();
    };

    if (cam.scale >= 34) {
      drawGridLines(0.25, "rgba(221, 225, 230, 0.035)", 1);
    }
    drawGridLines(1.0, "rgba(221, 225, 230, 0.08)", 1);

    // Planta Baixa Guia (Blueprint Tracing)
    if (project.blueprint?.visible && blueprintImg) {
      const bp = project.blueprint;
      const wM = bp.scaleWidthM;
      const hM = bp.scaleWidthM / Math.max(0.1, bp.aspectRatio);
      const topLeft = worldToScreen({
        x: bp.offsetX - wM / 2,
        z: bp.offsetZ - hM / 2,
      });
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, Math.min(1, bp.opacity));
      ctx.drawImage(
        blueprintImg,
        topLeft.sx,
        topLeft.sy,
        wM * cam.scale,
        hM * cam.scale
      );
      ctx.restore();
    }

    // Limite do terreno
    const lotTopLeft = worldToScreen({
      x: -project.lotWidth / 2,
      z: -project.lotDepth / 2,
    });
    ctx.save();
    ctx.strokeStyle = "rgba(221, 225, 230, 0.22)";
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(
      lotTopLeft.sx,
      lotTopLeft.sy,
      project.lotWidth * cam.scale,
      project.lotDepth * cam.scale
    );
    ctx.restore();

    // 3. Cômodos detectados + Área real em m² (clicáveis e arrastáveis)
    for (const room of rooms) {
      if (room.polygon.length < 3) continue;
      const isSelectedRoom = selected?.kind === "room" && selected.id === room.id;
      const overrideLabel = floor.roomOverrides?.[room.id]?.label?.trim();
      const displayLabel = overrideLabel || room.label;

      ctx.beginPath();
      room.polygon.forEach((p, idx) => {
        const { sx, sy } = worldToScreen(p);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fillStyle = isSelectedRoom
        ? "rgba(255, 117, 24, 0.16)"
        : "rgba(221, 225, 230, 0.075)";
      ctx.fill();

      if (isSelectedRoom) {
        ctx.save();
        ctx.strokeStyle = "#FF7518";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.restore();
      }

      const c = worldToScreen(room.centroid);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isSelectedRoom ? "#FFFFFF" : "#DDE1E6";
      ctx.font = "600 12px var(--font-space-grotesk), sans-serif";
      ctx.fillText(displayLabel.toUpperCase(), c.sx, c.sy - 8);
      ctx.fillStyle = "#FF7518";
      ctx.font = "500 11px var(--font-jetbrains-mono), monospace";
      ctx.fillText(`${room.areaM2.toFixed(2).replace(".", ",")} m²`, c.sx, c.sy + 9);

      if (isSelectedRoom) {
        ctx.fillStyle = "rgba(255, 117, 24, 0.9)";
        ctx.font = "500 9.5px var(--font-inter), sans-serif";
        ctx.fillText("Arraste para mover o cômodo", c.sx, c.sy + 24);
      }
    }

    // 4. Mobília 2D em escala métrica real
    for (const item of floor.furniture) {
      const catalog = getCatalogItemById(item.catalogId);
      const isSelected = selected?.kind === "furniture" && selected.id === item.id;
      const isColliding = checkFurnitureCollision(
        item,
        floor.walls,
        floor.nodes,
        floor.furniture
      );
      const center = worldToScreen({ x: item.x, z: item.z });
      const wPx = item.width * cam.scale;
      const dPx = item.depth * cam.scale;

      ctx.save();
      ctx.translate(center.sx, center.sy);
      ctx.rotate(-item.rotationY);

      ctx.fillStyle = isColliding
        ? "rgba(214, 69, 69, 0.32)"
        : isSelected
        ? "rgba(255, 117, 24, 0.28)"
        : "rgba(221, 225, 230, 0.16)";
      ctx.strokeStyle = isColliding
        ? "#EF4444"
        : isSelected
        ? "#FF7518"
        : catalog?.defaultColor ?? "#DDE1E6";
      ctx.lineWidth = isSelected || isColliding ? 2 : 1.3;

      ctx.fillRect(-wPx / 2, -dPx / 2, wPx, dPx);
      ctx.strokeRect(-wPx / 2, -dPx / 2, wPx, dPx);

      // Indicador frontal do móvel
      ctx.beginPath();
      ctx.moveTo(-wPx * 0.25, -dPx / 2 + 4);
      ctx.lineTo(wPx * 0.25, -dPx / 2 + 4);
      ctx.strokeStyle = isSelected ? "#FF7518" : "rgba(221,225,230,0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (cam.scale >= 32) {
        ctx.fillStyle = "#DDE1E6";
        ctx.font = "500 10px var(--font-inter), sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const shortLabel = item.name.split(" ").slice(0, 2).join(" ");
        ctx.fillText(shortLabel, 0, 0, Math.max(24, wPx - 6));
      }
      ctx.restore();
    }

    // 5. Paredes com espessura real
    for (const wall of floor.walls) {
      const corners = wallCorners2D(wall, floor.nodes);
      const pts = getWallEndpoints(wall, floor.nodes);
      if (!corners || !pts) continue;

      const isSelected = selected?.kind === "wall" && selected.id === wall.id;

      ctx.beginPath();
      corners.forEach((c, i) => {
        const { sx, sy } = worldToScreen(c);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();

      ctx.fillStyle = isSelected ? "#FF7518" : "#DDE1E6";
      ctx.fill();
      ctx.strokeStyle = isSelected ? "#FFFFFF" : "#20242B";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Cotas métricas por parede
      if (showDimensions) {
        const len = wallLength(wall, floor.nodes);
        const angle = wallAngle(wall, floor.nodes);
        const mid = {
          x: (pts.start.x + pts.end.x) / 2,
          z: (pts.start.z + pts.end.z) / 2,
        };
        const nx = -Math.sin(angle);
        const nz = Math.cos(angle);
        const labelPos = worldToScreen({
          x: mid.x + nx * (wall.thickness / 2 + 0.28),
          z: mid.z + nz * (wall.thickness / 2 + 0.28),
        });

        ctx.save();
        ctx.translate(labelPos.sx, labelPos.sy);
        let textAngle = angle;
        if (textAngle > Math.PI / 2 || textAngle < -Math.PI / 2) {
          textAngle += Math.PI;
        }
        ctx.rotate(textAngle);
        ctx.font = "500 10.5px var(--font-jetbrains-mono), monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label = `${len.toFixed(2).replace(".", ",")} m`;
        const metrics = ctx.measureText(label);
        ctx.fillStyle = "rgba(22, 25, 31, 0.84)";
        ctx.fillRect(
          -metrics.width / 2 - 4,
          -8,
          metrics.width + 8,
          16
        );
        ctx.fillStyle = isSelected ? "#FF7518" : "#DDE1E6";
        ctx.fillText(label, 0, 0);
        ctx.restore();
      }
    }

    // 6. Portas e Janelas vinculadas às paredes
    for (const op of floor.openings) {
      const wall = floor.walls.find((w) => w.id === op.wallId);
      if (!wall) continue;
      const pts = getWallEndpoints(wall, floor.nodes);
      if (!pts) continue;
      const len = wallLength(wall, floor.nodes);
      if (len < 0.01) continue;

      const angle = wallAngle(wall, floor.nodes);
      const t = op.offset / len;
      const cx = pts.start.x + (pts.end.x - pts.start.x) * t;
      const cz = pts.start.z + (pts.end.z - pts.start.z) * t;
      const center = worldToScreen({ x: cx, z: cz });
      const wPx = op.width * cam.scale;
      const thPx = Math.max(6, wall.thickness * cam.scale);
      const isSelected = selected?.kind === "opening" && selected.id === op.id;

      ctx.save();
      ctx.translate(center.sx, center.sy);
      ctx.rotate(angle);

      // Recorte limpo sobre a parede
      ctx.fillStyle = "#191D23";
      ctx.fillRect(-wPx / 2, -thPx / 2 - 1, wPx, thPx + 2);

      if (op.type === "door") {
        ctx.strokeStyle = isSelected ? "#FFFFFF" : "#FF7518";
        ctx.lineWidth = isSelected ? 2.4 : 1.8;

        if (op.openingStyle === "archway") {
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(-wPx / 2, -thPx / 2, wPx, thPx);
          ctx.setLineDash([]);
        } else if (op.openingStyle === "sliding_glass") {
          ctx.strokeStyle = isSelected ? "#FFFFFF" : "#7EC8E3";
          ctx.strokeRect(-wPx / 2, -thPx / 3, wPx * 0.54, thPx * 0.35);
          ctx.strokeRect(-wPx * 0.04, 0, wPx * 0.54, thPx * 0.35);
        } else if (op.openingStyle === "double_door") {
          const hw = wPx / 2;
          ctx.beginPath();
          ctx.moveTo(-hw, 0);
          ctx.lineTo(-hw, hw);
          ctx.moveTo(hw, 0);
          ctx.lineTo(hw, hw);
          ctx.stroke();
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(-hw, 0, hw, 0, Math.PI / 2);
          ctx.arc(hw, 0, hw, Math.PI / 2, Math.PI);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.beginPath();
          ctx.moveTo(-wPx / 2, 0);
          ctx.lineTo(-wPx / 2, wPx);
          ctx.stroke();

          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(-wPx / 2, 0, wPx, 0, Math.PI / 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        // Símbolo arquitetônico de janela (moldura + vidro duplo)
        ctx.strokeStyle = isSelected ? "#FF7518" : "#7EC8E3";
        ctx.lineWidth = op.openingStyle === "floor_to_ceiling" ? 2.6 : 2;
        ctx.strokeRect(-wPx / 2, -thPx / 2, wPx, thPx);
        ctx.beginPath();
        ctx.moveTo(-wPx / 2, 0);
        ctx.lineTo(wPx / 2, 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6.4 Escadas Paramétricas 2D
    for (const stair of floor.stairs ?? []) {
      const p = worldToScreen({ x: stair.x, z: stair.z });
      const wPx = (stair.type === "u_shape" ? stair.width * 2.1 : stair.width) * cam.scale;
      const lPx = stair.length * cam.scale;
      const isSelected = selected?.kind === "stair" && selected.id === stair.id;

      ctx.save();
      ctx.translate(p.sx, p.sy);
      ctx.rotate(-stair.rotationY);

      ctx.fillStyle = isSelected ? "rgba(255, 117, 24, 0.22)" : "rgba(221, 225, 230, 0.14)";
      ctx.strokeStyle = isSelected ? "#FF7518" : "#DDE1E6";
      ctx.lineWidth = isSelected ? 2 : 1.4;
      ctx.fillRect(-wPx / 2, -lPx / 2, wPx, lPx);
      ctx.strokeRect(-wPx / 2, -lPx / 2, wPx, lPx);

      // Linhas dos degraus
      const stepLines = Math.min(18, Math.max(4, stair.steps));
      ctx.beginPath();
      for (let i = 1; i < stepLines; i++) {
        const y = -lPx / 2 + (lPx * i) / stepLines;
        ctx.moveTo(-wPx / 2, y);
        ctx.lineTo(wPx / 2, y);
      }
      ctx.strokeStyle = isSelected ? "#FF7518" : "rgba(221, 225, 230, 0.45)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Seta direcional de subida
      ctx.beginPath();
      ctx.moveTo(0, -lPx * 0.35);
      ctx.lineTo(0, lPx * 0.35);
      ctx.lineTo(-5, lPx * 0.22);
      ctx.moveTo(0, lPx * 0.35);
      ctx.lineTo(5, lPx * 0.22);
      ctx.strokeStyle = "#FF7518";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.restore();
    }

    // 6.5 Pilares estruturais
    for (const pillar of floor.pillars ?? []) {
      const p = worldToScreen({ x: pillar.x, z: pillar.z });
      const wPx = pillar.width * cam.scale;
      const dPx = pillar.depth * cam.scale;
      const isSelected = selected?.kind === "pillar" && selected.id === pillar.id;

      ctx.save();
      ctx.fillStyle = isSelected ? "#FF7518" : "#7E8796";
      ctx.strokeStyle = isSelected ? "#FFFFFF" : "#DDE1E6";
      ctx.lineWidth = 1.6;
      if (pillar.shape === "round") {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(4, wPx / 2), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(p.sx - wPx / 2, p.sy - dPx / 2, wPx, dPx);
        ctx.strokeRect(p.sx - wPx / 2, p.sy - dPx / 2, wPx, dPx);
        // Hachura X estrutural
        ctx.beginPath();
        ctx.moveTo(p.sx - wPx / 2, p.sy - dPx / 2);
        ctx.lineTo(p.sx + wPx / 2, p.sy + dPx / 2);
        ctx.moveTo(p.sx + wPx / 2, p.sy - dPx / 2);
        ctx.lineTo(p.sx - wPx / 2, p.sy + dPx / 2);
        ctx.strokeStyle = "#20242B";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Nós de parede (alças editáveis)
    for (const node of floor.nodes) {
      const { sx, sy } = worldToScreen(node);
      const isHoveredSnap = snappedCursor?.nodeId === node.id;
      const isSelectedNode = selected?.kind === "node" && selected.id === node.id;

      ctx.beginPath();
      ctx.arc(sx, sy, isHoveredSnap || isSelectedNode ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle =
        isHoveredSnap || isSelectedNode ? "#FF7518" : "#20242B";
      ctx.fill();
      ctx.strokeStyle = "#DDE1E6";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 7.5 Smart Guides (alinhamento + cotas de distância até paredes)
    for (const g of smartGuides) {
      const a = worldToScreen({ x: g.x1, z: g.z1 });
      const b = worldToScreen({ x: g.x2, z: g.z2 });
      ctx.save();
      ctx.strokeStyle = g.kind === "align" ? "#FF7518" : "#7EC8E3";
      ctx.lineWidth = g.kind === "align" ? 1.5 : 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();
      ctx.setLineDash([]);

      if (g.label) {
        const mx = (a.sx + b.sx) / 2;
        const my = (a.sy + b.sy) / 2;
        ctx.font = "600 10px var(--font-jetbrains-mono), monospace";
        const tw = ctx.measureText(g.label).width;
        ctx.fillStyle = "rgba(22, 25, 31, 0.9)";
        ctx.fillRect(mx - tw / 2 - 4, my - 8, tw + 8, 16);
        ctx.fillStyle = "#7EC8E3";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(g.label, mx, my);
      }
      ctx.restore();
    }

    // 7.8 Pontos de calibração da Planta Baixa Guia
    if (blueprintCalibrationMode && calibPoints.length > 0) {
      calibPoints.forEach((pt, idx) => {
        const p = worldToScreen(pt);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#FF7518";
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "600 11px var(--font-jetbrains-mono), monospace";
        ctx.fillText(`P${idx + 1}`, p.sx + 10, p.sy - 8);
      });
      if (calibPoints.length === 2) {
        const p1 = worldToScreen(calibPoints[0]);
        const p2 = worldToScreen(calibPoints[1]);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.strokeStyle = "#FF7518";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // 8. Preview interativo de ferramenta ativa
    if (activeTool === "wall" && snappedCursor) {
      const cur = worldToScreen(snappedCursor.point);

      if (activeDrawStart) {
        const st = worldToScreen(activeDrawStart.point);
        const len = distance2D(activeDrawStart.point, snappedCursor.point);

        ctx.save();
        ctx.strokeStyle = "#FF7518";
        ctx.lineWidth = Math.max(4, 0.16 * cam.scale);
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.moveTo(st.sx, st.sy);
        ctx.lineTo(cur.sx, cur.sy);
        ctx.stroke();
        ctx.restore();

        // Etiqueta de comprimento em tempo real
        const midX = (st.sx + cur.sx) / 2;
        const midY = (st.sy + cur.sy) / 2 - 18;
        const txt = `${len.toFixed(2).replace(".", ",")} m${
          snappedCursor.isOrtho ? " · ORTO" : ""
        }`;
        ctx.font = "600 11px var(--font-jetbrains-mono), monospace";
        const mw = ctx.measureText(txt).width;
        ctx.fillStyle = "#FF7518";
        ctx.fillRect(midX - mw / 2 - 6, midY - 10, mw + 12, 20);
        ctx.fillStyle = "#16191F";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(txt, midX, midY);
      }

      // Alvo de snap
      ctx.beginPath();
      ctx.arc(cur.sx, cur.sy, 6, 0, Math.PI * 2);
      ctx.strokeStyle = "#FF7518";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Preview de porta/janela sobre parede próxima
    if ((activeTool === "door" || activeTool === "window") && cursorWorld) {
      const near = findNearestWall(cursorWorld, floor.walls, floor.nodes, 0.45);
      if (near) {
        const p = worldToScreen(near.projectedPoint);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 8, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 117, 24, 0.35)";
        ctx.fill();
        ctx.strokeStyle = "#FF7518";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Preview de inserção de móvel
    if (activeTool === "furniture" && snappedCursor) {
      const item = getCatalogItemById(placingCatalogId);
      if (item) {
        const p = worldToScreen(snappedCursor.point);
        const wPx = item.width * cam.scale;
        const dPx = item.depth * cam.scale;
        ctx.save();
        ctx.strokeStyle = "#FF7518";
        ctx.fillStyle = "rgba(255, 117, 24, 0.22)";
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.8;
        ctx.fillRect(p.sx - wPx / 2, p.sy - dPx / 2, wPx, dPx);
        ctx.strokeRect(p.sx - wPx / 2, p.sy - dPx / 2, wPx, dPx);
        ctx.restore();
      }
    }
  }, [
    size,
    cam,
    floor,
    rooms,
    project.lotWidth,
    project.lotDepth,
    project.blueprint,
    blueprintImg,
    blueprintCalibrationMode,
    calibPoints,
    smartGuides,
    selected,
    showDimensions,
    activeTool,
    activeDrawStart,
    cursorWorld,
    snappedCursor,
    placingCatalogId,
    worldToScreen,
    screenToWorld,
  ]);

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      sx: e.clientX - rect.left,
      sy: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!floor) return;
    const { sx, sy } = getLocalCoords(e);
    const world = screenToWorld(sx, sy);

    // Botão do meio ou direito -> Pan
    if (e.button === 1 || e.button === 2) {
      if (activeTool === "wall" && drawStart && e.button === 2) {
        setDrawStart(null);
        return;
      }
      panRef.current = {
        active: true,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startOffsetX: cam.offsetX,
        startOffsetY: cam.offsetY,
      };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }

    // Calibração de escala da Planta Baixa Guia (2 pontos)
    if (blueprintCalibrationMode && e.button === 0) {
      setCalibPoints((prev) => (prev.length >= 2 ? [world] : [...prev, world]));
      return;
    }

    const snapped = snapPoint(world, floor.nodes, {
      gridStep,
      nodeSnapRadius: 16 / cam.scale,
      orthoAnchor: drawStart?.point ?? null,
      enableGridSnap,
      enableOrthoSnap,
    });

    if (activeTool === "wall") {
      if (!drawStart) {
        setDrawStart({ point: snapped.point, nodeId: snapped.snappedNodeId });
      } else {
        addWallSegment(
          drawStart.point,
          snapped.point,
          drawStart.nodeId,
          snapped.snappedNodeId
        );
        // Encadeia automaticamente o próximo segmento; se fechou num nó existente, finaliza
        if (snapped.snappedNodeId) {
          setDrawStart(null);
        } else {
          setDrawStart({ point: snapped.point, nodeId: null });
        }
      }
      return;
    }

    if (activeTool === "door" || activeTool === "window") {
      const near = findNearestWall(world, floor.walls, floor.nodes, 0.45);
      if (near) {
        addOpeningOnWall(near.wallId, near.offset, activeTool);
      }
      return;
    }

    if (activeTool === "pillar") {
      addPillarAt(snapped.point, "square");
      return;
    }

    if (activeTool === "stair") {
      addStairAt(snapped.point, "straight");
      return;
    }

    if (activeTool === "furniture") {
      addFurnitureAt(placingCatalogId, snapped.point);
      return;
    }

    // Modo SELECT: checar Escada -> Pilar -> Nó -> Móvel -> Abertura -> Parede -> Cômodo -> Pan
    const hitStair = (floor.stairs ?? []).find((st) => {
      const cos = Math.cos(st.rotationY);
      const sin = Math.sin(st.rotationY);
      const dx = world.x - st.x;
      const dz = world.z - st.z;
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      const hw = (st.type === "u_shape" ? st.width * 2.1 : st.width) / 2 + 0.08;
      return Math.abs(lx) <= hw && Math.abs(lz) <= st.length / 2 + 0.08;
    });
    if (hitStair) {
      setSelected({ kind: "stair", id: hitStair.id });
      dragEntityRef.current = {
        kind: "stair",
        id: hitStair.id,
        dx: hitStair.x - world.x,
        dz: hitStair.z - world.z,
        moved: false,
      };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }

    const hitPillar = (floor.pillars ?? []).find(
      (pil) =>
        Math.hypot(world.x - pil.x, world.z - pil.z) <=
        Math.max(0.28, pil.width / 2 + 0.08)
    );
    if (hitPillar) {
      setSelected({ kind: "pillar", id: hitPillar.id });
      return;
    }

    const hitNode = floor.nodes.find(
      (n) => distance2D(n, world) <= 12 / cam.scale
    );
    if (hitNode) {
      setSelected({ kind: "node", id: hitNode.id });
      dragEntityRef.current = { kind: "node", id: hitNode.id, moved: false };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }

    // Checar móvel (em ordem reversa de desenho)
    for (let i = floor.furniture.length - 1; i >= 0; i--) {
      const f = floor.furniture[i];
      const cos = Math.cos(f.rotationY);
      const sin = Math.sin(f.rotationY);
      const dx = world.x - f.x;
      const dz = world.z - f.z;
      const localX = dx * cos - dz * sin;
      const localZ = dx * sin + dz * cos;
      if (
        Math.abs(localX) <= f.width / 2 + 0.05 &&
        Math.abs(localZ) <= f.depth / 2 + 0.05
      ) {
        setSelected({ kind: "furniture", id: f.id });
        dragEntityRef.current = {
          kind: "furniture",
          id: f.id,
          dx: f.x - world.x,
          dz: f.z - world.z,
          moved: false,
        };
        canvasRef.current?.setPointerCapture(e.pointerId);
        return;
      }
    }

    // Checar abertura (porta/janela)
    for (const op of floor.openings) {
      const wall = floor.walls.find((w) => w.id === op.wallId);
      if (!wall) continue;
      const pts = getWallEndpoints(wall, floor.nodes);
      if (!pts) continue;
      const len = wallLength(wall, floor.nodes);
      const t = len > 0 ? op.offset / len : 0;
      const ox = pts.start.x + (pts.end.x - pts.start.x) * t;
      const oz = pts.start.z + (pts.end.z - pts.start.z) * t;
      if (Math.hypot(world.x - ox, world.z - oz) <= Math.max(0.45, op.width / 2)) {
        setSelected({ kind: "opening", id: op.id });
        return;
      }
    }

    // Checar parede
    const nearWall = findNearestWall(world, floor.walls, floor.nodes, 0.28);
    if (nearWall) {
      setSelected({ kind: "wall", id: nearWall.wallId });
      return;
    }

    // Checar cômodo fechado (permite clicar no ambiente e arrastar o cômodo inteiro)
    const hitRoom = rooms.find((r) => pointInPolygon(world, r.polygon));
    if (hitRoom) {
      setSelected({ kind: "room", id: hitRoom.id });
      dragEntityRef.current = {
        kind: "room",
        id: hitRoom.id,
        lastX: world.x,
        lastZ: world.z,
        moved: false,
      };
      canvasRef.current?.setPointerCapture(e.pointerId);
      return;
    }

    // Fundo livre -> desseleciona e permite arrastar a planta (pan)
    setSelected(null);
    panRef.current = {
      active: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startOffsetX: cam.offsetX,
      startOffsetY: cam.offsetY,
    };
    canvasRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!floor) return;

    if (panRef.current.active) {
      setCam((prev) => ({
        ...prev,
        offsetX: panRef.current.startOffsetX + (e.clientX - panRef.current.startClientX),
        offsetY: panRef.current.startOffsetY + (e.clientY - panRef.current.startClientY),
      }));
      return;
    }

    const { sx, sy } = getLocalCoords(e);
    const world = screenToWorld(sx, sy);
    setCursorWorld(world);

    const snapped = snapPoint(world, floor.nodes, {
      gridStep,
      nodeSnapRadius: 16 / cam.scale,
      orthoAnchor: drawStart?.point ?? null,
      enableGridSnap,
      enableOrthoSnap,
    });
    setSnappedCursor({
      point: snapped.point,
      nodeId: snapped.snappedNodeId,
      isOrtho: snapped.isOrthoSnapped,
    });

    if (dragEntityRef.current?.kind === "node") {
      dragEntityRef.current.moved = true;
      moveNode(dragEntityRef.current.id, snapped.point, false);
    } else if (dragEntityRef.current?.kind === "stair") {
      dragEntityRef.current.moved = true;
      const targetPos = {
        x: world.x + dragEntityRef.current.dx,
        z: world.z + dragEntityRef.current.dz,
      };
      const snappedPos = enableGridSnap
        ? {
            x: Math.round(targetPos.x / gridStep) * gridStep,
            z: Math.round(targetPos.z / gridStep) * gridStep,
          }
        : targetPos;
      moveStair(dragEntityRef.current.id, snappedPos, false);
    } else if (dragEntityRef.current?.kind === "furniture") {
      dragEntityRef.current.moved = true;
      const furn = floor.furniture.find((f) => f.id === dragEntityRef.current?.id);
      const targetPos = {
        x: world.x + dragEntityRef.current.dx,
        z: world.z + dragEntityRef.current.dz,
      };
      const gridPos = enableGridSnap
        ? {
            x: Math.round(targetPos.x / gridStep) * gridStep,
            z: Math.round(targetPos.z / gridStep) * gridStep,
          }
        : targetPos;

      if (furn) {
        const smart = computeSmartGuidesAndDistances(
          gridPos,
          furn.width,
          furn.depth,
          furn.id,
          floor.furniture,
          floor.walls,
          floor.nodes
        );
        setSmartGuides(smart.guides);
        moveFurniture(dragEntityRef.current.id, smart.snappedPos, false);
      } else {
        moveFurniture(dragEntityRef.current.id, gridPos, false);
      }
    } else if (dragEntityRef.current?.kind === "room") {
      const step = enableGridSnap ? gridStep : 0.05;
      const rawDx = world.x - dragEntityRef.current.lastX;
      const rawDz = world.z - dragEntityRef.current.lastZ;
      const baseDx = Math.trunc(rawDx / step) * step;
      const baseDz = Math.trunc(rawDz / step) * step;
      if (Math.abs(baseDx) >= 0.001 || Math.abs(baseDz) >= 0.001) {
        const room = rooms.find((r) => r.id === dragEntityRef.current?.id);
        const snapRes = room
          ? computeRoomSnapDelta(room.nodeIds, floor.nodes, baseDx, baseDz)
          : { dx: baseDx, dz: baseDz, snapped: false };
        dragEntityRef.current.moved = true;
        dragEntityRef.current.lastX += snapRes.dx;
        dragEntityRef.current.lastZ += snapRes.dz;
        moveRoom(dragEntityRef.current.id, snapRes.dx, snapRes.dz, false);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (panRef.current.active) {
      panRef.current.active = false;
    }
    if (smartGuides.length > 0) {
      setSmartGuides([]);
    }
    if (dragEntityRef.current) {
      if (dragEntityRef.current.moved) {
        useProjectStore.getState().saveToLocalStorage();
      }
      dragEntityRef.current = null;
    }
    if (canvasRef.current?.hasPointerCapture(e.pointerId)) {
      canvasRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setCam((prev) => ({
      ...prev,
      scale: Math.max(18, Math.min(180, prev.scale * factor)),
    }));
  };

  const handleApplyBlueprintCalibration = () => {
    if (calibPoints.length < 2 || !project.blueprint) return;
    const measuredDist = distance2D(calibPoints[0], calibPoints[1]);
    const realDist = parseFloat(calibRealMeters.replace(",", "."));
    if (measuredDist < 0.05 || Number.isNaN(realDist) || realDist <= 0.1) return;
    const ratio = realDist / measuredDist;
    updateBlueprintOverlay({
      scaleWidthM: Number((project.blueprint.scaleWidthM * ratio).toFixed(2)),
    });
    setCalibPoints([]);
    setBlueprintCalibrationMode(false);
    setStatusMessage(
      `Planta Guia calibrada! Fator ajustado para ${realDist.toFixed(2)} m.`
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#191D23] select-none"
    >
      <canvas
        ref={canvasRef}
        id="editor-2d-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onContextMenu={(e) => e.preventDefault()}
        className={`h-full w-full touch-none ${
          blueprintCalibrationMode ||
          activeTool === "wall" ||
          activeTool === "door" ||
          activeTool === "window" ||
          activeTool === "stair" ||
          activeTool === "furniture"
            ? "cursor-crosshair"
            : "cursor-default"
        }`}
      />

      {/* Barra Flutuante de Calibração da Planta Baixa Guia */}
      {blueprintCalibrationMode && (
        <div className="absolute top-12 left-3 z-20 flex flex-wrap items-center gap-2 rounded-[8px] border border-[#FF7518] bg-[#16191F]/95 px-3 py-2 text-xs text-[#DDE1E6] shadow-2xl">
          {calibPoints.length < 2 ? (
            <span>
              Calibrando escala: clique em{" "}
              <strong>{calibPoints.length === 0 ? "2 pontos" : "mais 1 ponto"}</strong>{" "}
              de uma parede conhecida na planta.
            </span>
          ) : (
            <>
              <span>Medida real (m):</span>
              <input
                id="blueprint-calib-meters"
                type="number"
                step={0.1}
                min={0.2}
                value={calibRealMeters}
                onChange={(e) => setCalibRealMeters(e.target.value)}
                className="h-7 w-20 rounded border border-[#343B47] bg-[#DDE1E6] px-2 font-mono text-xs text-[#20242B]"
              />
              <button
                id="blueprint-calib-apply"
                type="button"
                onClick={handleApplyBlueprintCalibration}
                className="rounded bg-[#FF7518] px-2.5 py-1 text-[11px] font-semibold text-[#16191F] cursor-pointer"
              >
                Aplicar Escala
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setCalibPoints([]);
              setBlueprintCalibrationMode(false);
            }}
            className="rounded border border-[#343B47] px-2 py-1 text-[11px] text-[#9EA6B3] hover:text-[#DDE1E6] cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Rótulo Superior Esquerdo */}
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-[6px] border border-[#343B47] bg-[#20242B]/90 px-3 py-1.5 backdrop-blur-sm">
        <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF7518]">
          Planta 2D
        </span>
        <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#DDE1E6]">
          {floor?.name}
        </span>
        {cursorWorld && (
          <span className="hidden sm:inline font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#9EA6B3] ml-2">
            X: {cursorWorld.x.toFixed(2)}m · Z: {cursorWorld.z.toFixed(2)}m
          </span>
        )}
      </div>

      {/* Controles Inferiores do Canvas 2D */}
      <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
        <button
          id="canvas2d-toggle-snap"
          type="button"
          onClick={toggleGridSnap}
          aria-pressed={enableGridSnap}
          title="Snap na grade métrica"
          className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-medium cursor-pointer ${
            enableGridSnap
              ? "bg-[#FF7518] text-[#16191F] border-[#FF7518]"
              : "bg-[#20242B]/90 text-[#DDE1E6] border-[#343B47]"
          }`}
        >
          <Magnet className="h-3.5 w-3.5" />
          Grade {(gridStep * 100).toFixed(0)}cm
        </button>

        <button
          id="canvas2d-toggle-ortho"
          type="button"
          onClick={toggleOrthoSnap}
          aria-pressed={enableOrthoSnap}
          title="Alinhamento ortogonal 0°/45°/90°"
          className={`inline-flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-medium cursor-pointer ${
            enableOrthoSnap
              ? "bg-[#DDE1E6] text-[#20242B] border-[#DDE1E6]"
              : "bg-[#20242B]/90 text-[#DDE1E6] border-[#343B47]"
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          Orto
        </button>
      </div>

      {/* Zoom HUD */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-[6px] border border-[#343B47] bg-[#20242B]/90 p-1 backdrop-blur-sm">
        <button
          type="button"
          aria-label="Aproximar 2D"
          onClick={() =>
            setCam((c) => ({ ...c, scale: Math.min(180, c.scale * 1.2) }))
          }
          className="flex h-7 w-7 items-center justify-center rounded text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Afastar 2D"
          onClick={() =>
            setCam((c) => ({ ...c, scale: Math.max(18, c.scale / 1.2) }))
          }
          className="flex h-7 w-7 items-center justify-center rounded text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Centralizar planta"
          onClick={() => setCam({ scale: 52, offsetX: 0, offsetY: 0 })}
          className="flex h-7 w-7 items-center justify-center rounded text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
