"use client";

import { create } from "zustand";
import type {
  CameraMode,
  CustomCabinetSpec,
  EditorTool,
  Floor,
  OpeningType,
  Pillar,
  PillarShape,
  PlacedFurniture,
  ProjectDocument,
  ReferenceCapture,
  RoofConfig,
  SelectedEntity,
  Vec2,
  ViewMode,
  Wall,
  WallNode,
  WallOpening,
} from "@/core/geometry/types";
import {
  clampOpeningToWall,
  distance2D,
  resizeWallNodes,
  roundMeters,
} from "@/core/geometry/engine";
import { getCatalogItemById } from "@/core/catalog/furniture";
import { DECORATION_STYLES, type DecorationStylePreset } from "@/core/materials/catalog";
import { createContemporaryApartmentProject } from "@/core/project/templates";
import type { AiOperation } from "@/core/ai-ops/schema";

const STORAGE_KEY = "home-designer-3d:studio-project:v1";
const MAX_HISTORY = 40;

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function cloneProject(project: ProjectDocument): ProjectDocument {
  return JSON.parse(JSON.stringify(project)) as ProjectDocument;
}

function updateActiveFloor(
  project: ProjectDocument,
  updater: (floor: Floor) => Floor
): ProjectDocument {
  return {
    ...project,
    updatedAt: new Date().toISOString(),
    floors: project.floors.map((f) =>
      f.id === project.activeFloorId ? updater(f) : f
    ),
  };
}

export interface CapturedRender {
  id: string;
  label: string;
  dataUrl: string;
  createdAt: string;
  sunHour: number;
}

export interface StudioState {
  project: ProjectDocument;
  past: ProjectDocument[];
  future: ProjectDocument[];
  activeTool: EditorTool;
  viewMode: ViewMode;
  cameraMode: CameraMode;
  selected: SelectedEntity;
  placingCatalogId: string;
  gridStep: number;
  enableGridSnap: boolean;
  enableOrthoSnap: boolean;
  showDimensions: boolean;
  statusMessage: string | null;
  renders: CapturedRender[];

  // Navegação e UI
  setActiveTool: (tool: EditorTool) => void;
  setViewMode: (mode: ViewMode) => void;
  setCameraMode: (mode: CameraMode) => void;
  setSelected: (entity: SelectedEntity) => void;
  setPlacingCatalogId: (catalogId: string) => void;
  setGridStep: (step: number) => void;
  toggleGridSnap: () => void;
  toggleOrthoSnap: () => void;
  toggleDimensions: () => void;
  setStatusMessage: (msg: string | null) => void;
  addCapturedRender: (render: CapturedRender) => void;

  // Projeto, Pavimentos, Telhado, Estilos e Iluminação
  setProjectName: (name: string) => void;
  loadProject: (doc: ProjectDocument) => void;
  addFloor: () => void;
  setActiveFloor: (floorId: string) => void;
  setFloorMaterial: (materialId: string) => void;
  setSunHour: (hour: number) => void;
  toggleInteriorLights: () => void;
  toggleShowCeiling: () => void;
  updateRoof: (patch: Partial<RoofConfig>) => void;
  applyDecorationStyle: (styleId: DecorationStylePreset["id"]) => void;

  // Operações Geométricas (Sincronizadas 2D <-> 3D)
  addWallSegment: (
    start: Vec2,
    end: Vec2,
    startNodeId?: string | null,
    endNodeId?: string | null
  ) => void;
  updateWallProperties: (
    wallId: string,
    patch: Partial<Pick<Wall, "thickness" | "height" | "materialId">> & {
      targetLengthM?: number;
    }
  ) => void;
  moveNode: (nodeId: string, pos: Vec2, recordHistory?: boolean) => void;
  deleteSelected: () => void;

  // Pilares estruturais
  addPillarAt: (pos: Vec2, shape?: PillarShape) => void;
  updatePillar: (
    pillarId: string,
    patch: Partial<Pick<Pillar, "width" | "depth" | "height" | "shape" | "materialId">>
  ) => void;

  // Portas e Janelas vinculadas a paredes
  addOpeningOnWall: (wallId: string, offset: number, type: OpeningType) => void;
  updateOpening: (
    openingId: string,
    patch: Partial<Pick<WallOpening, "offset" | "width" | "height" | "sillHeight" | "swing">>
  ) => void;

  // Mobília e Objetos 3D (incluindo Planejados Paramétricos)
  addFurnitureAt: (catalogId: string, pos: Vec2) => void;
  moveFurniture: (id: string, pos: Vec2, recordHistory?: boolean) => void;
  updateFurniture: (
    id: string,
    patch: Partial<
      Pick<
        PlacedFurniture,
        "rotationY" | "width" | "depth" | "height" | "colorOverride" | "cabinetSpec"
      >
    >
  ) => void;
  duplicateSelectedFurniture: () => void;

  // Reconstrução de Ambiente Real e Operações Estruturadas da IA
  applyReconstructedRoom: (params: {
    roomLabel: string;
    nodes: WallNode[];
    walls: Wall[];
    openings: WallOpening[];
    floorMaterialId: string;
    ceilingHeight: number;
    capture?: ReferenceCapture;
  }) => void;
  applyAiOperations: (operations: AiOperation[]) => void;

  // Histórico e Persistência Local
  undo: () => void;
  redo: () => void;
  hydrateFromLocalStorage: () => void;
  saveToLocalStorage: () => void;
}

const DEFAULT_CABINET_SPEC: CustomCabinetSpec = {
  doors: 4,
  hasCountertop: true,
  countertopColor: "#DDE1E6",
  frontColor: "#2D333D",
};

export const useProjectStore = create<StudioState>((set, get) => {
  const pushAndUpdate = (updater: (current: ProjectDocument) => ProjectDocument) => {
    const state = get();
    const prevSnapshot = cloneProject(state.project);
    const nextProject = updater(state.project);
    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), prevSnapshot];
    set({
      project: nextProject,
      past: nextPast,
      future: [],
    });
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProject));
      } catch {
        // Ignora erro de cota de storage
      }
    }
  };

  return {
    project: createContemporaryApartmentProject(),
    past: [],
    future: [],
    activeTool: "select",
    viewMode: "split",
    cameraMode: "orbit",
    selected: null,
    placingCatalogId: "sofa-3-lugares",
    gridStep: 0.1,
    enableGridSnap: true,
    enableOrthoSnap: true,
    showDimensions: true,
    statusMessage: null,
    renders: [],

    setActiveTool: (tool) => set({ activeTool: tool, statusMessage: null }),
    setViewMode: (mode) => set({ viewMode: mode }),
    setCameraMode: (mode) => set({ cameraMode: mode }),
    setSelected: (entity) => set({ selected: entity }),
    setPlacingCatalogId: (catalogId) =>
      set({ placingCatalogId: catalogId, activeTool: "furniture" }),
    setGridStep: (step) => set({ gridStep: step }),
    toggleGridSnap: () => set((s) => ({ enableGridSnap: !s.enableGridSnap })),
    toggleOrthoSnap: () => set((s) => ({ enableOrthoSnap: !s.enableOrthoSnap })),
    toggleDimensions: () => set((s) => ({ showDimensions: !s.showDimensions })),
    setStatusMessage: (msg) => set({ statusMessage: msg }),
    addCapturedRender: (render) =>
      set((s) => ({ renders: [render, ...s.renders].slice(0, 12) })),

    setProjectName: (name) =>
      pushAndUpdate((p) => ({ ...p, name: name.trim() || "Projeto sem nome" })),

    loadProject: (doc) => {
      const cloned = cloneProject(doc);
      set({
        project: cloned,
        past: [],
        future: [],
        selected: null,
        activeTool: "select",
        statusMessage: `Projeto "${cloned.name}" carregado.`,
      });
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cloned));
        } catch {
          // ignore
        }
      }
    },

    addFloor: () =>
      pushAndUpdate((p) => {
        const idx = p.floors.length;
        const prevFloor = p.floors[p.floors.length - 1];
        const elevation = prevFloor
          ? roundMeters(prevFloor.elevation + prevFloor.ceilingHeight)
          : 0;
        const newFloor: Floor = {
          id: uid("floor"),
          name: `${idx + 1}º Pavimento`,
          levelIndex: idx,
          elevation,
          ceilingHeight: 2.9,
          floorMaterialId: prevFloor?.floorMaterialId ?? "porcelanato-prata",
          nodes: [],
          walls: [],
          openings: [],
          pillars: [],
          furniture: [],
        };
        return {
          ...p,
          activeFloorId: newFloor.id,
          floors: [...p.floors, newFloor],
        };
      }),

    setActiveFloor: (floorId) =>
      set((s) => ({
        project: { ...s.project, activeFloorId: floorId },
        selected: null,
      })),

    setFloorMaterial: (materialId) =>
      pushAndUpdate((p) =>
        updateActiveFloor(p, (f) => ({ ...f, floorMaterialId: materialId }))
      ),

    setSunHour: (hour) =>
      set((s) => ({
        project: { ...s.project, sunHour: Math.max(6, Math.min(22, hour)) },
      })),

    toggleInteriorLights: () =>
      set((s) => ({
        project: {
          ...s.project,
          interiorLightsOn: !s.project.interiorLightsOn,
        },
      })),

    toggleShowCeiling: () =>
      set((s) => ({
        project: { ...s.project, showCeiling: !s.project.showCeiling },
      })),

    updateRoof: (patch) =>
      pushAndUpdate((p) => {
        const current: RoofConfig = p.roof ?? {
          enabled: false,
          style: "platibanda",
          overhang: 0.45,
          pitchHeight: 1.4,
          color: "#2C323C",
        };
        return {
          ...p,
          roof: { ...current, ...patch },
        };
      }),

    applyDecorationStyle: (styleId) => {
      const style = DECORATION_STYLES.find((s) => s.id === styleId);
      if (!style) return;
      pushAndUpdate((p) => ({
        ...updateActiveFloor(p, (f) => ({
          ...f,
          floorMaterialId: style.floorMaterialId,
          walls: f.walls.map((w, idx) => ({
            ...w,
            materialId:
              idx % 4 === 0 ? style.accentWallMaterialId : style.wallMaterialId,
          })),
        })),
        sunHour: style.sunHour,
        interiorLightsOn: style.interiorLightsOn,
      }));
      set({ statusMessage: `Estilo "${style.name}" aplicado ao pavimento.` });
    },

    addWallSegment: (start, end, startNodeId, endNodeId) => {
      if (distance2D(start, end) < 0.25) {
        set({ statusMessage: "Parede muito curta (mínimo 0,25 m)." });
        return;
      }

      let createdWallId = "";
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => {
          const nextNodes = [...floor.nodes];

          const resolveNode = (pt: Vec2, existingId?: string | null): string => {
            if (existingId && nextNodes.some((n) => n.id === existingId)) {
              return existingId;
            }
            const nearby = nextNodes.find((n) => distance2D(n, pt) < 0.08);
            if (nearby) return nearby.id;
            const id = uid("n");
            nextNodes.push({ id, x: roundMeters(pt.x), z: roundMeters(pt.z) });
            return id;
          };

          const sId = resolveNode(start, startNodeId);
          const eId = resolveNode(end, endNodeId);
          if (sId === eId) return floor;

          const duplicate = floor.walls.some(
            (w) =>
              (w.startNodeId === sId && w.endNodeId === eId) ||
              (w.startNodeId === eId && w.endNodeId === sId)
          );
          if (duplicate) return floor;

          createdWallId = uid("w");
          const newWall: Wall = {
            id: createdWallId,
            startNodeId: sId,
            endNodeId: eId,
            thickness: 0.16,
            height: floor.ceilingHeight,
            materialId: "tinta-neva",
          };

          return {
            ...floor,
            nodes: nextNodes,
            walls: [...floor.walls, newWall],
          };
        })
      );

      if (createdWallId) {
        set({
          selected: { kind: "wall", id: createdWallId },
          statusMessage: "Parede adicionada e sincronizada no 3D.",
        });
      }
    },

    updateWallProperties: (wallId, patch) =>
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => {
          let nextNodes = floor.nodes;
          if (typeof patch.targetLengthM === "number") {
            nextNodes = resizeWallNodes(
              wallId,
              patch.targetLengthM,
              floor.nodes,
              floor.walls
            );
          }

          const nextWalls = floor.walls.map((w) =>
            w.id === wallId
              ? {
                  ...w,
                  thickness:
                    typeof patch.thickness === "number"
                      ? roundMeters(Math.max(0.08, Math.min(0.6, patch.thickness)))
                      : w.thickness,
                  height:
                    typeof patch.height === "number"
                      ? roundMeters(Math.max(1.2, Math.min(6, patch.height)))
                      : w.height,
                  materialId: patch.materialId ?? w.materialId,
                }
              : w
          );

          const updatedWall = nextWalls.find((w) => w.id === wallId);
          const nextOpenings = updatedWall
            ? floor.openings.map((o) => {
                if (o.wallId !== wallId) return o;
                const check = clampOpeningToWall(
                  o,
                  updatedWall,
                  nextNodes,
                  floor.openings,
                  o.id
                );
                return { ...o, ...check.opening };
              })
            : floor.openings;

          return {
            ...floor,
            nodes: nextNodes,
            walls: nextWalls,
            openings: nextOpenings,
          };
        })
      ),

    moveNode: (nodeId, pos, recordHistory = false) => {
      const apply = (p: ProjectDocument) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          nodes: floor.nodes.map((n) =>
            n.id === nodeId
              ? { ...n, x: roundMeters(pos.x), z: roundMeters(pos.z) }
              : n
          ),
        }));

      if (recordHistory) pushAndUpdate(apply);
      else set((s) => ({ project: apply(s.project) }));
    },

    addPillarAt: (pos, shape = "square") => {
      const id = uid("pil");
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => {
          const pillar: Pillar = {
            id,
            x: roundMeters(pos.x),
            z: roundMeters(pos.z),
            width: 0.3,
            depth: 0.3,
            height: floor.ceilingHeight,
            shape,
            materialId: "concreto-grafite",
          };
          return {
            ...floor,
            pillars: [...(floor.pillars ?? []), pillar],
          };
        })
      );
      set({
        selected: { kind: "pillar", id },
        activeTool: "select",
        statusMessage: "Pilar estrutural inserido no 2D e 3D.",
      });
    },

    updatePillar: (pillarId, patch) =>
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          pillars: (floor.pillars ?? []).map((pil) =>
            pil.id === pillarId ? { ...pil, ...patch } : pil
          ),
        }))
      ),

    addOpeningOnWall: (wallId, offset, type) => {
      const state = get();
      const floor = state.project.floors.find(
        (f) => f.id === state.project.activeFloorId
      );
      const wall = floor?.walls.find((w) => w.id === wallId);
      if (!floor || !wall) return;

      const draft: Omit<WallOpening, "id"> =
        type === "door"
          ? {
              wallId,
              type: "door",
              offset,
              width: 0.9,
              height: 2.1,
              sillHeight: 0,
              swing: "right",
            }
          : {
              wallId,
              type: "window",
              offset,
              width: 1.5,
              height: 1.2,
              sillHeight: 1.0,
            };

      const validation = clampOpeningToWall(draft, wall, floor.nodes, floor.openings);
      if (!validation.valid) {
        set({
          statusMessage:
            validation.reason ?? "Não foi possível inserir a abertura.",
        });
        return;
      }

      const id = uid("op");
      pushAndUpdate((p) =>
        updateActiveFloor(p, (f) => ({
          ...f,
          openings: [...f.openings, { id, ...validation.opening }],
        }))
      );
      set({
        selected: { kind: "opening", id },
        statusMessage:
          type === "door"
            ? "Porta vinculada à parede e recortada no 3D."
            : "Janela vinculada à parede e recortada no 3D.",
      });
    },

    updateOpening: (openingId, patch) =>
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => {
          const current = floor.openings.find((o) => o.id === openingId);
          if (!current) return floor;
          const wall = floor.walls.find((w) => w.id === current.wallId);
          if (!wall) return floor;

          const merged = { ...current, ...patch };
          const check = clampOpeningToWall(
            merged,
            wall,
            floor.nodes,
            floor.openings,
            openingId
          );
          if (!check.valid) return floor;

          return {
            ...floor,
            openings: floor.openings.map((o) =>
              o.id === openingId ? { id: o.id, ...check.opening } : o
            ),
          };
        })
      ),

    addFurnitureAt: (catalogId, pos) => {
      const item = getCatalogItemById(catalogId);
      if (!item) return;

      const id = uid("furn");
      const placed: PlacedFurniture = {
        id,
        catalogId: item.id,
        name: item.name,
        x: roundMeters(pos.x),
        z: roundMeters(pos.z),
        y: 0,
        rotationY: 0,
        width: item.width,
        depth: item.depth,
        height: item.height,
        cabinetSpec:
          item.id === "armario-planejado" ? { ...DEFAULT_CABINET_SPEC } : undefined,
      };

      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          furniture: [...floor.furniture, placed],
        }))
      );
      set({
        selected: { kind: "furniture", id },
        activeTool: "select",
        statusMessage: `${item.name} inserido no projeto 2D e 3D.`,
      });
    },

    moveFurniture: (id, pos, recordHistory = false) => {
      const apply = (p: ProjectDocument) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          furniture: floor.furniture.map((f) =>
            f.id === id
              ? { ...f, x: roundMeters(pos.x), z: roundMeters(pos.z) }
              : f
          ),
        }));

      if (recordHistory) pushAndUpdate(apply);
      else set((s) => ({ project: apply(s.project) }));
    },

    updateFurniture: (id, patch) =>
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          furniture: floor.furniture.map((f) =>
            f.id === id ? { ...f, ...patch } : f
          ),
        }))
      ),

    duplicateSelectedFurniture: () => {
      const state = get();
      if (state.selected?.kind !== "furniture") return;
      const floor = state.project.floors.find(
        (f) => f.id === state.project.activeFloorId
      );
      const item = floor?.furniture.find((f) => f.id === state.selected?.id);
      if (!item) return;

      const id = uid("furn");
      const copy: PlacedFurniture = {
        ...item,
        id,
        x: roundMeters(item.x + 0.6),
        z: roundMeters(item.z + 0.6),
      };

      pushAndUpdate((p) =>
        updateActiveFloor(p, (f) => ({
          ...f,
          furniture: [...f.furniture, copy],
        }))
      );
      set({
        selected: { kind: "furniture", id },
        statusMessage: `${item.name} duplicado.`,
      });
    },

    deleteSelected: () => {
      const sel = get().selected;
      if (!sel) return;

      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => {
          if (sel.kind === "wall") {
            const nextWalls = floor.walls.filter((w) => w.id !== sel.id);
            const nextOpenings = floor.openings.filter((o) => o.wallId !== sel.id);
            const usedNodeIds = new Set(
              nextWalls.flatMap((w) => [w.startNodeId, w.endNodeId])
            );
            const nextNodes = floor.nodes.filter((n) => usedNodeIds.has(n.id));
            return {
              ...floor,
              walls: nextWalls,
              openings: nextOpenings,
              nodes: nextNodes,
            };
          }
          if (sel.kind === "opening") {
            return {
              ...floor,
              openings: floor.openings.filter((o) => o.id !== sel.id),
            };
          }
          if (sel.kind === "pillar") {
            return {
              ...floor,
              pillars: (floor.pillars ?? []).filter((pil) => pil.id !== sel.id),
            };
          }
          if (sel.kind === "furniture") {
            return {
              ...floor,
              furniture: floor.furniture.filter((f) => f.id !== sel.id),
            };
          }
          return floor;
        })
      );

      set({ selected: null, statusMessage: "Elemento removido." });
    },

    applyReconstructedRoom: ({
      roomLabel,
      nodes,
      walls,
      openings,
      floorMaterialId,
      ceilingHeight,
      capture,
    }) => {
      pushAndUpdate((p) => {
        const updated = updateActiveFloor(p, (floor) => ({
          ...floor,
          name: roomLabel || floor.name,
          ceilingHeight,
          floorMaterialId,
          nodes,
          walls,
          openings,
          pillars: [],
          furniture: [],
        }));
        return {
          ...updated,
          name: `Reconstrução — ${roomLabel}`,
          referenceCaptures: capture
            ? [capture, ...(p.referenceCaptures ?? [])].slice(0, 6)
            : p.referenceCaptures,
        };
      });
      set({
        selected: null,
        activeTool: "select",
        statusMessage: `Ambiente "${roomLabel}" reconstruído em 2D e 3D totalmente editáveis.`,
      });
    },

    applyAiOperations: (operations) => {
      if (operations.length === 0) return;

      pushAndUpdate((p) => {
        let next = cloneProject(p);

        for (const op of operations) {
          if (op.type === "apply_style") {
            const style = DECORATION_STYLES.find((s) => s.id === op.styleId);
            if (style) {
              next = {
                ...updateActiveFloor(next, (f) => ({
                  ...f,
                  floorMaterialId: style.floorMaterialId,
                  walls: f.walls.map((w, idx) => ({
                    ...w,
                    materialId:
                      idx % 4 === 0
                        ? style.accentWallMaterialId
                        : style.wallMaterialId,
                  })),
                })),
                sunHour: style.sunHour,
                interiorLightsOn: style.interiorLightsOn,
              };
            }
          } else if (op.type === "set_floor_material") {
            next = updateActiveFloor(next, (f) => ({
              ...f,
              floorMaterialId: op.materialId,
            }));
          } else if (op.type === "set_walls_material") {
            next = updateActiveFloor(next, (f) => ({
              ...f,
              walls: f.walls.map((w) => ({ ...w, materialId: op.materialId })),
            }));
          } else if (op.type === "configure_lighting") {
            next = {
              ...next,
              sunHour: op.sunHour,
              interiorLightsOn: op.interiorLightsOn,
            };
          } else if (op.type === "configure_roof") {
            const currentRoof = next.roof ?? {
              enabled: false,
              style: "platibanda",
              overhang: 0.45,
              pitchHeight: 1.4,
              color: "#2C323C",
            };
            next = {
              ...next,
              roof: {
                ...currentRoof,
                enabled: op.enabled,
                style: op.style,
              },
            };
          } else if (op.type === "place_furniture") {
            const cat = getCatalogItemById(op.catalogId);
            if (cat) {
              const placed: PlacedFurniture = {
                id: uid("ai-furn"),
                catalogId: cat.id,
                name: cat.name,
                x: roundMeters(op.x),
                z: roundMeters(op.z),
                y: 0,
                rotationY: op.rotationY,
                width: op.width ?? cat.width,
                depth: op.depth ?? cat.depth,
                height: op.height ?? cat.height,
                colorOverride: op.colorOverride,
                cabinetSpec:
                  cat.id === "armario-planejado"
                    ? { ...DEFAULT_CABINET_SPEC }
                    : undefined,
              };
              next = updateActiveFloor(next, (f) => ({
                ...f,
                furniture: [...f.furniture, placed],
              }));
            }
          }
        }

        return next;
      });

      set({
        statusMessage: `${operations.length} alteração(ões) da IA aplicada(s). Use Ctrl+Z para desfazer.`,
      });
    },

    undo: () => {
      const { past, project, future } = get();
      if (past.length === 0) return;
      const previous = past[past.length - 1];
      set({
        project: previous,
        past: past.slice(0, -1),
        future: [cloneProject(project), ...future.slice(0, MAX_HISTORY - 1)],
        selected: null,
        statusMessage: "Ação desfeita.",
      });
    },

    redo: () => {
      const { past, project, future } = get();
      if (future.length === 0) return;
      const next = future[0];
      set({
        project: next,
        past: [...past, cloneProject(project)],
        future: future.slice(1),
        selected: null,
        statusMessage: "Ação refeita.",
      });
    },

    hydrateFromLocalStorage: () => {
      if (typeof window === "undefined") return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as ProjectDocument;
        if (parsed && Array.isArray(parsed.floors) && parsed.floors.length > 0) {
          set({ project: parsed });
        }
      } catch {
        // Mantém projeto padrão se localStorage estiver corrompido
      }
    },

    saveToLocalStorage: () => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(get().project));
        set({
          statusMessage:
            "Projeto salvo localmente no navegador (nuvem Supabase pendente de ativação).",
        });
      } catch {
        set({ statusMessage: "Não foi possível salvar no armazenamento local." });
      }
    },
  };
});
