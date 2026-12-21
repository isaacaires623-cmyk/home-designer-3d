"use client";

import { useMemo } from "react";
import {
  RotateCw,
  Copy,
  Trash2,
  AlertTriangle,
  Ruler,
  X,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Move,
} from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import {
  calculateFloorMetrics,
  checkFurnitureCollision,
  detectRooms,
  wallLength,
} from "@/core/geometry/engine";
import { ARCHITECTURAL_MATERIALS } from "@/core/materials/catalog";

interface StudioInspectorProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

/**
 * Painel de Propriedades em PRATA NEVA (#DDE1E6 — 30% da identidade visual)
 * para edição numérica exata de cômodos, paredes, portas, janelas, móveis e leitura de áreas.
 */
export function StudioInspector({
  mobileOpen = false,
  onCloseMobile,
}: StudioInspectorProps) {
  const project = useProjectStore((s) => s.project);
  const selected = useProjectStore((s) => s.selected);
  const statusMessage = useProjectStore((s) => s.statusMessage);

  const updateWallProperties = useProjectStore((s) => s.updateWallProperties);
  const updateOpening = useProjectStore((s) => s.updateOpening);
  const updatePillar = useProjectStore((s) => s.updatePillar);
  const updateStair = useProjectStore((s) => s.updateStair);
  const updateFurniture = useProjectStore((s) => s.updateFurniture);
  const updateRoomOverride = useProjectStore((s) => s.updateRoomOverride);
  const moveRoom = useProjectStore((s) => s.moveRoom);
  const duplicateSelectedFurniture = useProjectStore(
    (s) => s.duplicateSelectedFurniture
  );
  const deleteSelected = useProjectStore((s) => s.deleteSelected);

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

  const metrics = useMemo(
    () => (floor ? calculateFloorMetrics(floor) : null),
    [floor]
  );

  const selectedWall =
    selected?.kind === "wall"
      ? floor?.walls.find((w) => w.id === selected.id)
      : undefined;

  const selectedOpening =
    selected?.kind === "opening"
      ? floor?.openings.find((o) => o.id === selected.id)
      : undefined;

  const selectedPillar =
    selected?.kind === "pillar"
      ? (floor?.pillars ?? []).find((p) => p.id === selected.id)
      : undefined;

  const selectedStair =
    selected?.kind === "stair"
      ? (floor?.stairs ?? []).find((st) => st.id === selected.id)
      : undefined;

  const selectedFurniture =
    selected?.kind === "furniture"
      ? floor?.furniture.find((f) => f.id === selected.id)
      : undefined;

  const selectedRoom =
    selected?.kind === "room"
      ? rooms.find((r) => r.id === selected.id)
      : undefined;

  const wallMaterials = ARCHITECTURAL_MATERIALS.filter(
    (m) => m.category === "parede" || m.category === "ambos"
  );

  const floorMaterials = ARCHITECTURAL_MATERIALS.filter(
    (m) => m.category === "piso" || m.category === "ambos"
  );

  const furnitureColliding =
    selectedFurniture && floor
      ? checkFurnitureCollision(
          selectedFurniture,
          floor.walls,
          floor.nodes,
          floor.furniture
        )
      : false;

  const headerTitle = selectedRoom
    ? "Propriedades · Cômodo"
    : selectedWall
    ? "Propriedades · Parede"
    : selectedOpening
    ? `Propriedades · ${
        selectedOpening.type === "door" ? "Porta" : "Janela"
      }`
    : selectedPillar
    ? "Propriedades · Pilar"
    : selectedStair
    ? "Propriedades · Escada 3D"
    : selectedFurniture
    ? "Propriedades · Móvel 3D"
    : "Resumo do Projeto";

  const renderBody = () => (
    <div className="flex-1 overflow-y-auto p-4 space-y-5">
      {/* Status de feedback da última ação */}
      {statusMessage && (
        <div className="rounded-[6px] bg-[#20242B] px-3 py-2 text-[11px] leading-relaxed text-[#DDE1E6]">
          {statusMessage}
        </div>
      )}

      {/* INSPETOR DE CÔMODO (Renomear, Piso PBR Individual e Mover Cômodo Inteiro) */}
      {selectedRoom && floor && (
        <div className="space-y-4">
          <div>
            <label
              htmlFor="inspector-room-label"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75"
            >
              Nome do Cômodo
            </label>
            <input
              id="inspector-room-label"
              type="text"
              value={
                floor.roomOverrides?.[selectedRoom.id]?.label ??
                selectedRoom.label
              }
              onChange={(e) =>
                updateRoomOverride(selectedRoom.id, { label: e.target.value })
              }
              className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3 text-sm font-semibold text-[#20242B] focus:border-[#FF7518] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-[8px] bg-[#20242B] p-3 text-[#DDE1E6]">
            <div>
              <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[9.5px] uppercase text-[#FF7518]">
                Área Útil
              </span>
              <strong className="font-[family-name:var(--font-space-grotesk)] text-lg">
                {selectedRoom.areaM2.toFixed(2).replace(".", ",")} m²
              </strong>
            </div>
            <div>
              <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[9.5px] uppercase text-[#9EA6B3]">
                Perímetro
              </span>
              <strong className="font-[family-name:var(--font-space-grotesk)] text-lg">
                {selectedRoom.perimeterM.toFixed(2).replace(".", ",")} m
              </strong>
            </div>
          </div>

          {/* Mover Cômodo Inteiro por Botões de Precisão (0,25m) */}
          <div className="rounded-[8px] border border-[#BCC3CE] bg-[#EDF0F4] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]">
              <Move className="h-3.5 w-3.5 text-[#FF7518]" />
              Mover Cômodo Inteiro (±0,25 m)
            </div>
            <p className="mt-1 text-[10.5px] text-[#20242B]/70">
              Você também pode arrastar diretamente na Planta 2D.
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 max-w-[160px] mx-auto">
              <div />
              <button
                id="room-nudge-up"
                type="button"
                aria-label="Mover cômodo para cima"
                onClick={() => moveRoom(selectedRoom.id, 0, -0.25, true)}
                className="flex h-8 items-center justify-center rounded bg-[#20242B] text-[#DDE1E6] hover:bg-[#FF7518] hover:text-[#16191F] cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <div />
              <button
                id="room-nudge-left"
                type="button"
                aria-label="Mover cômodo para esquerda"
                onClick={() => moveRoom(selectedRoom.id, -0.25, 0, true)}
                className="flex h-8 items-center justify-center rounded bg-[#20242B] text-[#DDE1E6] hover:bg-[#FF7518] hover:text-[#16191F] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="flex h-8 items-center justify-center rounded border border-[#BCC3CE] font-mono text-[10px] text-[#20242B]/70">
                25cm
              </div>
              <button
                id="room-nudge-right"
                type="button"
                aria-label="Mover cômodo para direita"
                onClick={() => moveRoom(selectedRoom.id, 0.25, 0, true)}
                className="flex h-8 items-center justify-center rounded bg-[#20242B] text-[#DDE1E6] hover:bg-[#FF7518] hover:text-[#16191F] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <div />
              <button
                id="room-nudge-down"
                type="button"
                aria-label="Mover cômodo para baixo"
                onClick={() => moveRoom(selectedRoom.id, 0, 0.25, true)}
                className="flex h-8 items-center justify-center rounded bg-[#20242B] text-[#DDE1E6] hover:bg-[#FF7518] hover:text-[#16191F] cursor-pointer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <div />
            </div>
          </div>

          {/* Piso PBR Individual para este Cômodo */}
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
              Piso PBR deste Cômodo
            </span>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {floorMaterials.map((mat) => {
                const currentMatId =
                  floor.roomOverrides?.[selectedRoom.id]?.floorMaterialId ??
                  floor.floorMaterialId;
                const active = currentMatId === mat.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() =>
                      updateRoomOverride(selectedRoom.id, {
                        floorMaterialId: mat.id,
                      })
                    }
                    className={`flex items-center gap-2 rounded-[6px] border px-2 py-1.5 text-left text-[11px] font-medium cursor-pointer ${
                      active
                        ? "border-[#FF7518] bg-[#20242B] text-[#DDE1E6]"
                        : "border-[#BCC3CE] bg-[#EDF0F4] text-[#20242B] hover:bg-white"
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-[3px] border border-black/15"
                      style={{ backgroundColor: mat.color }}
                    />
                    <span className="truncate">{mat.name.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* INSPETOR DE PAREDE */}
      {selectedWall && floor && (
        <div className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
              Comprimento (m)
            </label>
            <input
              id="inspector-wall-length"
              type="number"
              step={0.05}
              min={0.4}
              max={40}
              value={Number(wallLength(selectedWall, floor.nodes).toFixed(2))}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!Number.isNaN(val) && val >= 0.4) {
                  updateWallProperties(selectedWall.id, { targetLengthM: val });
                }
              }}
              className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3 font-[family-name:var(--font-jetbrains-mono)] text-sm text-[#20242B]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
                Espessura (m)
              </label>
              <input
                id="inspector-wall-thickness"
                type="number"
                step={0.01}
                min={0.08}
                max={0.5}
                value={selectedWall.thickness}
                onChange={(e) =>
                  updateWallProperties(selectedWall.id, {
                    thickness: parseFloat(e.target.value) || 0.15,
                  })
                }
                className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
                Altura (m)
              </label>
              <input
                id="inspector-wall-height"
                type="number"
                step={0.1}
                min={1.2}
                max={6}
                value={selectedWall.height}
                onChange={(e) =>
                  updateWallProperties(selectedWall.id, {
                    height: parseFloat(e.target.value) || 2.8,
                  })
                }
                className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-sm"
              />
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
              Revestimento / Tinta
            </span>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {wallMaterials.map((mat) => {
                const active = selectedWall.materialId === mat.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() =>
                      updateWallProperties(selectedWall.id, {
                        materialId: mat.id,
                      })
                    }
                    className={`flex items-center gap-2 rounded-[6px] border px-2 py-1.5 text-left text-[11px] font-medium cursor-pointer ${
                      active
                        ? "border-[#FF7518] bg-[#20242B] text-[#DDE1E6]"
                        : "border-[#BCC3CE] bg-[#EDF0F4] text-[#20242B] hover:bg-white"
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-[3px] border border-black/15"
                      style={{ backgroundColor: mat.color }}
                    />
                    <span className="truncate">{mat.name.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            id="inspector-delete-btn"
            type="button"
            onClick={deleteSelected}
            className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-2 text-xs font-semibold text-[#DDE1E6] hover:bg-[#B92B2B] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Excluir parede
          </button>
        </div>
      )}

      {/* INSPETOR DE PORTA / JANELA */}
      {selectedOpening && (
        <div className="space-y-4">
          <div>
            <label
              htmlFor="inspector-opening-style"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75"
            >
              Modelo / Estilo
            </label>
            <select
              id="inspector-opening-style"
              value={selectedOpening.openingStyle ?? "standard"}
              onChange={(e) => {
                const style = e.target.value as
                  | "standard"
                  | "sliding_glass"
                  | "double_door"
                  | "floor_to_ceiling"
                  | "archway";
                updateOpening(selectedOpening.id, {
                  openingStyle: style,
                  ...(style === "sliding_glass" ? { width: 1.8 } : {}),
                  ...(style === "double_door" ? { width: 1.6 } : {}),
                  ...(style === "floor_to_ceiling"
                    ? { sillHeight: 0.1, height: 2.3 }
                    : {}),
                });
              }}
              className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 text-xs font-semibold text-[#20242B]"
            >
              {selectedOpening.type === "door" ? (
                <>
                  <option value="standard">Porta Padrão (Madeira)</option>
                  <option value="sliding_glass">Porta de Correr (Vidro)</option>
                  <option value="double_door">Porta Dupla de Entrada</option>
                  <option value="archway">Vão Livre / Passagem</option>
                </>
              ) : (
                <>
                  <option value="standard">Janela Padrão c/ Peitoril</option>
                  <option value="floor_to_ceiling">
                    Pele de Vidro Piso-Teto
                  </option>
                </>
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
                Largura (m)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.5}
                max={4.5}
                value={selectedOpening.width}
                onChange={(e) =>
                  updateOpening(selectedOpening.id, {
                    width: parseFloat(e.target.value) || selectedOpening.width,
                  })
                }
                className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
                Altura (m)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.4}
                max={2.7}
                value={selectedOpening.height}
                onChange={(e) =>
                  updateOpening(selectedOpening.id, {
                    height: parseFloat(e.target.value) || selectedOpening.height,
                  })
                }
                className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-sm"
              />
            </div>
          </div>

          {selectedOpening.type === "window" && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
                Altura do Peitoril (m)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.1}
                max={2.1}
                value={selectedOpening.sillHeight}
                onChange={(e) =>
                  updateOpening(selectedOpening.id, {
                    sillHeight: parseFloat(e.target.value) || 0.9,
                  })
                }
                className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
              Distância do Início da Parede (m)
            </label>
            <input
              type="number"
              step={0.1}
              value={selectedOpening.offset}
              onChange={(e) =>
                updateOpening(selectedOpening.id, {
                  offset: parseFloat(e.target.value) || selectedOpening.offset,
                })
              }
              className="mt-1 h-9 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-sm"
            />
          </div>

          <button
            type="button"
            onClick={deleteSelected}
            className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-2 text-xs font-semibold text-[#DDE1E6] hover:bg-[#B92B2B] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remover abertura
          </button>
        </div>
      )}

      {/* INSPETOR DE MÓVEL 3D */}
      {selectedFurniture && (
        <div className="space-y-4">
          <div>
            <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[#20242B]">
              {selectedFurniture.name}
            </h3>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#20242B]/70">
              Posição: X {selectedFurniture.x.toFixed(2)}m · Z{" "}
              {selectedFurniture.z.toFixed(2)}m
            </p>
          </div>

          {furnitureColliding && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[#B92B2B]/40 bg-[#B92B2B]/15 p-2.5 text-xs text-[#7F1D1D]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Colisão detectada com parede ou outro móvel. Arraste no 2D para
                ajustar.
              </span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
                Rotação
              </span>
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs">
                {Math.round((selectedFurniture.rotationY * 180) / Math.PI)}°
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                id="inspector-rotate-45"
                type="button"
                onClick={() =>
                  updateFurniture(selectedFurniture.id, {
                    rotationY:
                      (selectedFurniture.rotationY + Math.PI / 4) %
                      (Math.PI * 2),
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-2 text-xs font-medium text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5 text-[#FF7518]" />
                +45°
              </button>
              <button
                id="inspector-rotate-90"
                type="button"
                onClick={() =>
                  updateFurniture(selectedFurniture.id, {
                    rotationY:
                      (selectedFurniture.rotationY + Math.PI / 2) %
                      (Math.PI * 2),
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-2 text-xs font-medium text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5 text-[#FF7518]" />
                +90°
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Larg. (m)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.2}
                value={selectedFurniture.width}
                onChange={(e) =>
                  updateFurniture(selectedFurniture.id, {
                    width: parseFloat(e.target.value) || selectedFurniture.width,
                  })
                }
                className="mt-1 h-8 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 font-[family-name:var(--font-jetbrains-mono)] text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Prof. (m)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.2}
                value={selectedFurniture.depth}
                onChange={(e) =>
                  updateFurniture(selectedFurniture.id, {
                    depth: parseFloat(e.target.value) || selectedFurniture.depth,
                  })
                }
                className="mt-1 h-8 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 font-[family-name:var(--font-jetbrains-mono)] text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Alt. (m)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.1}
                value={selectedFurniture.height}
                onChange={(e) =>
                  updateFurniture(selectedFurniture.id, {
                    height: parseFloat(e.target.value) || selectedFurniture.height,
                  })
                }
                className="mt-1 h-8 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 font-[family-name:var(--font-jetbrains-mono)] text-xs"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="inspector-furniture-y"
              className="flex items-center justify-between text-[10px] font-semibold uppercase text-[#20242B]/70"
            >
              <span>Elevação do Piso (Y em metros)</span>
              <span className="font-mono text-[#FF7518]">
                {selectedFurniture.y.toFixed(2)} m
              </span>
            </label>
            <input
              id="inspector-furniture-y"
              type="number"
              step={0.05}
              min={0}
              max={3.5}
              value={selectedFurniture.y}
              onChange={(e) =>
                updateFurniture(selectedFurniture.id, {
                  y: Math.max(0, parseFloat(e.target.value) || 0),
                })
              }
              className="mt-1 h-8 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 font-[family-name:var(--font-jetbrains-mono)] text-xs"
            />
          </div>

          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#20242B]/75">
              Acabamento / Cor
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                "#B7BEC8",
                "#3A404B",
                "#9E7854",
                "#DDE1E6",
                "#D8D2C6",
                "#FF7518",
                "#3D6B48",
              ].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() =>
                    updateFurniture(selectedFurniture.id, {
                      colorOverride: hex,
                    })
                  }
                  aria-label={`Aplicar cor ${hex}`}
                  className={`h-7 w-7 rounded-full border-2 cursor-pointer ${
                    selectedFurniture.colorOverride === hex
                      ? "border-[#FF7518] scale-110"
                      : "border-[#20242B]/25"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          {selectedFurniture.catalogId === "armario-planejado" &&
            (() => {
              const spec = selectedFurniture.cabinetSpec ?? {
                doors: 4,
                hasCountertop: true,
                countertopColor: "#DDE1E6",
                frontColor: "#2D333D",
              };
              return (
                <div className="space-y-3 rounded-[8px] border border-[#BCC3CE] bg-[#EDF0F4] p-3">
                  <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase text-[#20242B]">
                    Marcenaria Planejada Paramétrica
                  </span>
                  <div>
                    <label className="flex justify-between text-[11px]">
                      <span>Módulos / Portas</span>
                      <strong className="font-mono">{spec.doors}</strong>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={8}
                      step={1}
                      value={spec.doors}
                      onChange={(e) =>
                        updateFurniture(selectedFurniture.id, {
                          cabinetSpec: {
                            ...spec,
                            doors: Number(e.target.value),
                          },
                        })
                      }
                      className="mt-1 w-full accent-[#FF7518]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={spec.hasCountertop}
                      onChange={(e) =>
                        updateFurniture(selectedFurniture.id, {
                          cabinetSpec: {
                            ...spec,
                            hasCountertop: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#FF7518]"
                    />
                    Incluir tampo em pedra / quartzito
                  </label>
                </div>
              );
            })()}

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={duplicateSelectedFurniture}
              className="inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-[#20242B]/25 bg-[#EDF0F4] py-2 text-xs font-semibold text-[#20242B] hover:bg-white cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              Duplicar
            </button>
            <button
              type="button"
              onClick={deleteSelected}
              className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-2 text-xs font-semibold text-[#DDE1E6] hover:bg-[#B92B2B] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Excluir
            </button>
          </div>
        </div>
      )}

      {/* INSPETOR DE PILAR ESTRUTURAL */}
      {selectedPillar && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(["square", "round"] as const).map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() => updatePillar(selectedPillar.id, { shape })}
                className={`rounded-[6px] py-2 text-xs font-semibold cursor-pointer ${
                  selectedPillar.shape === shape
                    ? "bg-[#FF7518] text-[#16191F]"
                    : "bg-[#20242B] text-[#DDE1E6]"
                }`}
              >
                {shape === "square" ? "Quadrado" : "Circular"}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Larg. / Diâm. (m)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.15}
                max={1.2}
                value={selectedPillar.width}
                onChange={(e) => {
                  const v = parseFloat(e.target.value) || 0.3;
                  updatePillar(selectedPillar.id, { width: v, depth: v });
                }}
                className="mt-1 h-9 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Altura (m)
              </label>
              <input
                type="number"
                step={0.1}
                min={1.2}
                max={6}
                value={selectedPillar.height}
                onChange={(e) =>
                  updatePillar(selectedPillar.id, {
                    height: parseFloat(e.target.value) || 2.8,
                  })
                }
                className="mt-1 h-9 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-mono text-xs"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={deleteSelected}
            className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-2 text-xs font-semibold text-[#DDE1E6] hover:bg-[#B92B2B] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remover pilar
          </button>
        </div>
      )}

      {/* INSPETOR DE ESCADA 3D PARAMÉTRICA */}
      {selectedStair && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "straight", label: "Reta" },
                { id: "l_shape", label: "Em L" },
                { id: "u_shape", label: "Em U" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => updateStair(selectedStair.id, { type: t.id })}
                className={`rounded-[6px] py-2 text-xs font-semibold cursor-pointer ${
                  selectedStair.type === t.id
                    ? "bg-[#FF7518] text-[#16191F]"
                    : "bg-[#20242B] text-[#DDE1E6]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Largura (m)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.7}
                max={2.4}
                value={selectedStair.width}
                onChange={(e) =>
                  updateStair(selectedStair.id, {
                    width: Math.max(0.7, parseFloat(e.target.value) || 1.0),
                  })
                }
                className="mt-1 h-8 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Comprimento (m)
              </label>
              <input
                type="number"
                step={0.1}
                min={1.4}
                max={7.0}
                value={selectedStair.length}
                onChange={(e) =>
                  updateStair(selectedStair.id, {
                    length: Math.max(1.4, parseFloat(e.target.value) || 3.2),
                  })
                }
                className="mt-1 h-8 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Altura (m)
              </label>
              <input
                type="number"
                step={0.1}
                min={1.0}
                max={5.0}
                value={selectedStair.height}
                onChange={(e) =>
                  updateStair(selectedStair.id, {
                    height: Math.max(1.0, parseFloat(e.target.value) || 2.8),
                  })
                }
                className="mt-1 h-8 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                Degraus
              </label>
              <input
                type="number"
                step={1}
                min={5}
                max={28}
                value={selectedStair.steps}
                onChange={(e) =>
                  updateStair(selectedStair.id, {
                    steps: Math.max(5, parseInt(e.target.value, 10) || 15),
                  })
                }
                className="mt-1 h-8 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 font-mono text-xs"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              updateStair(selectedStair.id, {
                rotationY:
                  (selectedStair.rotationY + Math.PI / 2) % (Math.PI * 2),
              })
            }
            className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-2 text-xs font-medium text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5 text-[#FF7518]" />
            Girar Escada +90°
          </button>

          <button
            type="button"
            onClick={deleteSelected}
            className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-2 text-xs font-semibold text-[#DDE1E6] hover:bg-[#B92B2B] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remover escada
          </button>
        </div>
      )}

      {/* RESUMO MÉTRICO QUANDO NADA ESTÁ SELECIONADO */}
      {!selectedRoom &&
        !selectedWall &&
        !selectedOpening &&
        !selectedPillar &&
        !selectedStair &&
        !selectedFurniture &&
        metrics && (
          <div className="space-y-4">
            <div className="rounded-[8px] bg-[#20242B] p-4 text-[#DDE1E6]">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.12em] text-[#FF7518]">
                Área Construída Detectada
              </span>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold">
                {metrics.totalFloorAreaM2.toFixed(2).replace(".", ",")} m²
              </p>
              <p className="mt-1 text-[11px] text-[#9EA6B3]">
                {metrics.roomCount} ambiente(s) fechado(s) no pavimento atual
              </p>
            </div>

            <dl className="space-y-2 rounded-[8px] border border-[#BCC3CE] bg-[#EDF0F4] p-3.5 font-[family-name:var(--font-jetbrains-mono)] text-xs">
              <div className="flex justify-between">
                <dt className="text-[#20242B]/70">Paredes (total)</dt>
                <dd className="font-semibold">
                  {metrics.totalWallLengthM.toFixed(2).replace(".", ",")} m
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#20242B]/70">Área líquida paredes</dt>
                <dd className="font-semibold">
                  {metrics.netWallAreaM2.toFixed(2).replace(".", ",")} m²
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#20242B]/70">Portas / Janelas</dt>
                <dd className="font-semibold">
                  {metrics.doorCount} / {metrics.windowCount}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#20242B]/70">Pilares / Móveis 3D</dt>
                <dd className="font-semibold">
                  {metrics.pillarCount} / {metrics.furnitureCount}
                </dd>
              </div>
            </dl>

            <div className="rounded-[8px] border border-[#BCC3CE] bg-[#EDF0F4] p-3.5 text-xs leading-relaxed text-[#20242B]/80">
              <p className="font-semibold text-[#20242B]">Como projetar:</p>
              <ul className="mt-1.5 space-y-1">
                <li>
                  • Clique em <strong>Cômodos</strong> para inserir ambientes prontos.
                </li>
                <li>
                  • Clique dentro de um cômodo no 2D para{" "}
                  <strong>arrastar o cômodo inteiro</strong>.
                </li>
                <li>
                  • Use <strong>Móvel 3D</strong> para buscar e inserir cadeiras,
                  sofás, camas e eletros.
                </li>
              </ul>
            </div>

            <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] leading-relaxed text-[#20242B]/65">
              Salvamento local ativo no navegador. Sincronização em nuvem
              (Supabase) ainda não conectada.
            </p>
          </div>
        )}
    </div>
  );

  return (
    <>
      {/* Painel Fixo em Desktop Largo (xl+) */}
      <aside className="hidden xl:flex w-72 shrink-0 flex-col border-l border-[#BCC3CE] bg-[#DDE1E6] text-[#20242B]">
        <div className="flex items-center justify-between border-b border-[#20242B]/15 px-4 py-3">
          <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#20242B]">
            {headerTitle}
          </span>
          <Ruler className="h-4 w-4 text-[#FF7518]" />
        </div>
        {renderBody()}
      </aside>

      {/* Gaveta Slide-Over Direita em Mobile / Tablet (< xl) */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={headerTitle}
          className="fixed inset-0 z-40 flex justify-end xl:hidden bg-[#16191F]/70 backdrop-blur-xs"
          onClick={onCloseMobile}
        >
          <div
            className="flex h-full w-[85vw] max-w-xs flex-col border-l border-[#BCC3CE] bg-[#DDE1E6] text-[#20242B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#20242B]/15 bg-[#CFD5DE] px-4 py-3">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#20242B]">
                {headerTitle}
              </span>
              <button
                id="mobile-inspector-close"
                type="button"
                onClick={onCloseMobile}
                aria-label="Fechar propriedades"
                className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#20242B]/20 bg-[#EDF0F4] text-[#20242B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderBody()}
          </div>
        </div>
      )}
    </>
  );
}
