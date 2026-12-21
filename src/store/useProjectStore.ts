"use client";

import { create } from "zustand";
import type {
  BlueprintOverlay,
  CameraMode,
  CustomCabinetSpec,
  EditorTool,
  Floor,
  OpeningStyle,
  OpeningType,
  Pillar,
  PillarShape,
  PlacedFurniture,
  ProjectDocument,
  ReferenceCapture,
  RoofConfig,
  RoomOverride,
  SavedCamera,
  SelectedEntity,
  Staircase,
  StairType,
  Vec2,
  ViewMode,
  Wall,
  WallNode,
  WallOpening,
} from "@/core/geometry/types";
import {
  clampOpeningToWall,
  computeSupportElevation,
  detectRooms,
  distance2D,
  pointInPolygon,
  resizeWallNodes,
  roundMeters,
} from "@/core/geometry/engine";
import { getCatalogItemById } from "@/core/catalog/furniture";
import { DECORATION_STYLES, type DecorationStylePreset } from "@/core/materials/catalog";
import {
  createBlankProject,
  createContemporaryApartmentProject,
  createVillaWithPoolProject,
} from "@/core/project/templates";
import type { AiOperation } from "@/core/ai-ops/schema";

const STORAGE_KEY = "home-designer-3d:studio-project:v1";
const LIBRARY_KEY = "home-designer-3d:projects-library:v2";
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

function upsertProjectInList(
  list: ProjectDocument[],
  project: ProjectDocument
): ProjectDocument[] {
  const copy = cloneProject(project);
  const exists = list.some((p) => p.id === copy.id);
  if (exists) {
    return list.map((p) => (p.id === copy.id ? copy : p));
  }
  return [copy, ...list];
}

function persistLibrary(project: ProjectDocument, library: ProjectDocument[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
  } catch {
    // Ignora cota de localStorage
  }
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
  savedProjects: ProjectDocument[];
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
  cutawayWalls: boolean;
  paintBucketMaterialId: string | null;
  presentationMode: boolean;
  blueprintCalibrationMode: boolean;
  pendingCameraFlyTo: SavedCamera | null;
  statusMessage: string | null;
  renders: CapturedRender[];

  // Navegação e UI
  setActiveTool: (tool: EditorTool) => void;
  setViewMode: (mode: ViewMode) => void;
  setCameraMode: (mode: CameraMode) => void;
  setSelected: (entity: SelectedEntity) => void;
  setPlacingCatalogId: (catalogId: string) => void;
  setPaintBucketMaterialId: (materialId: string | null) => void;
  setGridStep: (step: number) => void;
  toggleGridSnap: () => void;
  toggleOrthoSnap: () => void;
  toggleDimensions: () => void;
  toggleCutawayWalls: () => void;
  togglePresentationMode: () => void;
  setBlueprintCalibrationMode: (active: boolean) => void;
  setStatusMessage: (msg: string | null) => void;
  addCapturedRender: (render: CapturedRender) => void;

  // Múltiplos Projetos ("Meus Projetos")
  setProjectName: (name: string) => void;
  loadProject: (doc: ProjectDocument) => void;
  createNewProject: (params: {
    name: string;
    mode: "blank" | "custom_house" | "apartamento" | "casa-piscina";
    widthM?: number;
    depthM?: number;
  }) => void;
  openSavedProject: (projectId: string) => void;
  duplicateSavedProject: (projectId: string) => void;
  deleteSavedProject: (projectId: string) => void;

  // Pavimentos, Telhado, Estilos, Iluminação e Câmeras
  addFloor: () => void;
  setActiveFloor: (floorId: string) => void;
  setFloorMaterial: (materialId: string) => void;
  setSunHour: (hour: number) => void;
  toggleInteriorLights: () => void;
  toggleLightTempK: () => void;
  toggleShowCeiling: () => void;
  updateRoof: (patch: Partial<RoofConfig>) => void;
  applyDecorationStyle: (styleId: DecorationStylePreset["id"]) => void;
  paintWall: (wallId: string, materialId: string) => void;
  paintRoomFloor: (roomId: string, materialId: string) => void;
  saveCameraAngle: (name: string, position: [number, number, number], target: [number, number, number]) => void;
  deleteSavedCamera: (cameraId: string) => void;
  setPendingCameraFlyTo: (cam: SavedCamera | null) => void;

  // Planta Baixa Guia (Blueprint Tracing)
  setBlueprintOverlay: (bp: BlueprintOverlay | null) => void;
  updateBlueprintOverlay: (patch: Partial<BlueprintOverlay>) => void;

  // Cômodos (Adicionar bloco pronto, Renomear, Piso Individual e Mover Cômodo Inteiro)
  addRoomBlock: (params: {
    label: string;
    widthM: number;
    depthM: number;
    floorMaterialId: string;
  }) => void;
  updateRoomOverride: (roomId: string, patch: Partial<RoomOverride>) => void;
  moveRoom: (roomId: string, dx: number, dz: number, recordHistory?: boolean) => void;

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

  // Pilares estruturais e Escadas 3D
  addPillarAt: (pos: Vec2, shape?: PillarShape) => void;
  updatePillar: (
    pillarId: string,
    patch: Partial<Pick<Pillar, "width" | "depth" | "height" | "shape" | "materialId">>
  ) => void;
  addStairAt: (pos: Vec2, type?: StairType) => void;
  moveStair: (stairId: string, pos: Vec2, recordHistory?: boolean) => void;
  updateStair: (
    stairId: string,
    patch: Partial<Pick<Staircase, "type" | "width" | "length" | "height" | "steps" | "rotationY" | "materialId">>
  ) => void;

  // Portas e Janelas vinculadas a paredes
  addOpeningOnWall: (wallId: string, offset: number, type: OpeningType, openingStyle?: OpeningStyle) => void;
  updateOpening: (
    openingId: string,
    patch: Partial<Pick<WallOpening, "offset" | "width" | "height" | "sillHeight" | "swing" | "openingStyle">>
  ) => void;

  // Mobília e Objetos 3D (incluindo Planejados Paramétricos, Empilhamento Y e .GLB)
  addFurnitureAt: (catalogId: string, pos: Vec2) => void;
  addCustomGlbFurniture: (name: string, glbUrl: string, width?: number, depth?: number, height?: number) => void;
  moveFurniture: (id: string, pos: Vec2, recordHistory?: boolean) => void;
  updateFurniture: (
    id: string,
    patch: Partial<
      Pick<
        PlacedFurniture,
        "y" | "rotationY" | "width" | "depth" | "height" | "colorOverride" | "cabinetSpec"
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

const INITIAL_PROJECT = createContemporaryApartmentProject();

export const useProjectStore = create<StudioState>((set, get) => {
  const pushAndUpdate = (updater: (current: ProjectDocument) => ProjectDocument) => {
    const state = get();
    const prevSnapshot = cloneProject(state.project);
    const nextProject = updater(state.project);
    const nextLibrary = upsertProjectInList(state.savedProjects, nextProject);
    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), prevSnapshot];
    set({
      project: nextProject,
      savedProjects: nextLibrary,
      past: nextPast,
      future: [],
    });
    persistLibrary(nextProject, nextLibrary);
  };

  return {
    project: INITIAL_PROJECT,
    savedProjects: [INITIAL_PROJECT, createVillaWithPoolProject()],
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
    cutawayWalls: false,
    paintBucketMaterialId: null,
    presentationMode: false,
    blueprintCalibrationMode: false,
    pendingCameraFlyTo: null,
    statusMessage: null,
    renders: [],

    setActiveTool: (tool) =>
      set({
        activeTool: tool,
        paintBucketMaterialId: tool === "paint" ? get().paintBucketMaterialId : null,
        statusMessage: null,
      }),
    setViewMode: (mode) => set({ viewMode: mode }),
    setCameraMode: (mode) => set({ cameraMode: mode }),
    setSelected: (entity) => set({ selected: entity }),
    setPlacingCatalogId: (catalogId) =>
      set({ placingCatalogId: catalogId, activeTool: "furniture" }),
    setPaintBucketMaterialId: (materialId) =>
      set({
        paintBucketMaterialId: materialId,
        activeTool: materialId ? "paint" : "select",
        statusMessage: materialId
          ? "Balde 3D ativo: clique em qualquer parede ou piso no 3D para aplicar."
          : null,
      }),
    setGridStep: (step) => set({ gridStep: step }),
    toggleGridSnap: () => set((s) => ({ enableGridSnap: !s.enableGridSnap })),
    toggleOrthoSnap: () => set((s) => ({ enableOrthoSnap: !s.enableOrthoSnap })),
    toggleDimensions: () => set((s) => ({ showDimensions: !s.showDimensions })),
    toggleCutawayWalls: () => set((s) => ({ cutawayWalls: !s.cutawayWalls })),
    togglePresentationMode: () =>
      set((s) => ({
        presentationMode: !s.presentationMode,
        viewMode: !s.presentationMode ? "3d" : s.viewMode,
      })),
    setBlueprintCalibrationMode: (active) =>
      set({
        blueprintCalibrationMode: active,
        statusMessage: active
          ? "Clique em 2 pontos da planta guia com medida conhecida para calibrar a escala."
          : null,
      }),
    setStatusMessage: (msg) => set({ statusMessage: msg }),
    addCapturedRender: (render) =>
      set((s) => ({ renders: [render, ...s.renders].slice(0, 12) })),

    setProjectName: (name) =>
      pushAndUpdate((p) => ({ ...p, name: name.trim() || "Projeto sem nome" })),

    loadProject: (doc) => {
      const cloned = cloneProject(doc);
      const nextLib = upsertProjectInList(get().savedProjects, cloned);
      set({
        project: cloned,
        savedProjects: nextLib,
        past: [],
        future: [],
        selected: null,
        activeTool: "select",
        statusMessage: `Projeto "${cloned.name}" aberto.`,
      });
      persistLibrary(cloned, nextLib);
    },

    createNewProject: ({ name, mode, widthM = 9, depthM = 7 }) => {
      let created: ProjectDocument;
      if (mode === "apartamento") {
        created = {
          ...createContemporaryApartmentProject(),
          id: uid("proj"),
          name: name.trim() || "Novo Apartamento",
          updatedAt: new Date().toISOString(),
        };
      } else if (mode === "casa-piscina") {
        created = {
          ...createVillaWithPoolProject(),
          id: uid("proj"),
          name: name.trim() || "Nova Casa com Piscina",
          updatedAt: new Date().toISOString(),
        };
      } else if (mode === "custom_house") {
        const w = Math.max(3, Math.min(22, roundMeters(widthM, 2)));
        const d = Math.max(3, Math.min(22, roundMeters(depthM, 2)));
        const hw = roundMeters(w / 2, 2);
        const hd = roundMeters(d / 2, 2);
        const n1 = uid("n");
        const n2 = uid("n");
        const n3 = uid("n");
        const n4 = uid("n");
        const wSouth = uid("w");
        const wNorth = uid("w");
        created = {
          id: uid("proj"),
          name: name.trim() || `Casa ${w}×${d} m`,
          schemaVersion: 1,
          updatedAt: new Date().toISOString(),
          lotWidth: Math.max(14, Math.ceil(w + 6)),
          lotDepth: Math.max(14, Math.ceil(d + 6)),
          activeFloorId: "floor-1",
          sunHour: 16,
          interiorLightsOn: true,
          showCeiling: false,
          floors: [
            {
              id: "floor-1",
              name: "Térreo",
              levelIndex: 0,
              elevation: 0,
              ceilingHeight: 2.9,
              floorMaterialId: "porcelanato-prata",
              nodes: [
                { id: n1, x: -hw, z: -hd },
                { id: n2, x: hw, z: -hd },
                { id: n3, x: hw, z: hd },
                { id: n4, x: -hw, z: hd },
              ],
              walls: [
                { id: wNorth, startNodeId: n1, endNodeId: n2, thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
                { id: uid("w"), startNodeId: n2, endNodeId: n3, thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
                { id: wSouth, startNodeId: n3, endNodeId: n4, thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
                { id: uid("w"), startNodeId: n4, endNodeId: n1, thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
              ],
              openings: [
                { id: uid("op"), wallId: wSouth, type: "door", offset: hw, width: 1.0, height: 2.15, sillHeight: 0, swing: "right" },
                { id: uid("op"), wallId: wNorth, type: "window", offset: hw, width: Math.min(2.4, w * 0.45), height: 1.4, sillHeight: 0.9 },
              ],
              pillars: [],
              furniture: [],
            },
          ],
        };
      } else {
        created = {
          ...createBlankProject(),
          id: uid("proj"),
          name: name.trim() || "Novo Projeto em Branco",
          updatedAt: new Date().toISOString(),
        };
      }

      const nextLib = upsertProjectInList(get().savedProjects, created);
      set({
        project: created,
        savedProjects: nextLib,
        past: [],
        future: [],
        selected: null,
        activeTool: mode === "blank" ? "wall" : "select",
        statusMessage: `Novo projeto "${created.name}" criado.`,
      });
      persistLibrary(created, nextLib);
    },

    openSavedProject: (projectId) => {
      const target = get().savedProjects.find((p) => p.id === projectId);
      if (!target) return;
      const cloned = cloneProject(target);
      set({
        project: cloned,
        past: [],
        future: [],
        selected: null,
        activeTool: "select",
        statusMessage: `Projeto "${cloned.name}" carregado.`,
      });
      persistLibrary(cloned, get().savedProjects);
    },

    duplicateSavedProject: (projectId) => {
      const target = get().savedProjects.find((p) => p.id === projectId);
      if (!target) return;
      const copy: ProjectDocument = {
        ...cloneProject(target),
        id: uid("proj"),
        name: `${target.name} (Cópia)`,
        updatedAt: new Date().toISOString(),
      };
      const nextLib = [copy, ...get().savedProjects];
      set({
        project: copy,
        savedProjects: nextLib,
        past: [],
        future: [],
        selected: null,
        statusMessage: `Projeto duplicado: "${copy.name}".`,
      });
      persistLibrary(copy, nextLib);
    },

    deleteSavedProject: (projectId) => {
      const state = get();
      const remaining = state.savedProjects.filter((p) => p.id !== projectId);
      if (remaining.length === 0) {
        const fresh = createBlankProject();
        set({
          project: fresh,
          savedProjects: [fresh],
          past: [],
          future: [],
          selected: null,
          statusMessage: "Projeto excluído. Novo projeto em branco iniciado.",
        });
        persistLibrary(fresh, [fresh]);
        return;
      }
      const nextActive =
        state.project.id === projectId ? cloneProject(remaining[0]) : state.project;
      set({
        project: nextActive,
        savedProjects: remaining,
        selected: null,
        statusMessage: "Projeto excluído da biblioteca local.",
      });
      persistLibrary(nextActive, remaining);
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

    toggleLightTempK: () =>
      set((s) => ({
        project: {
          ...s.project,
          lightTempK: s.project.lightTempK === 4000 ? 2700 : 4000,
        },
      })),

    toggleShowCeiling: () =>
      set((s) => ({
        project: { ...s.project, showCeiling: !s.project.showCeiling },
      })),

    paintWall: (wallId, materialId) => {
      pushAndUpdate((p) =>
        updateActiveFloor(p, (f) => ({
          ...f,
          walls: f.walls.map((w) =>
            w.id === wallId ? { ...w, materialId } : w
          ),
        }))
      );
      set({ statusMessage: "Material aplicado à parede no 3D." });
    },

    paintRoomFloor: (roomId, materialId) => {
      pushAndUpdate((p) =>
        updateActiveFloor(p, (f) => ({
          ...f,
          roomOverrides: {
            ...(f.roomOverrides ?? {}),
            [roomId]: {
              ...(f.roomOverrides?.[roomId] ?? {}),
              floorMaterialId: materialId,
            },
          },
        }))
      );
      set({ statusMessage: "Piso PBR aplicado ao cômodo no 3D." });
    },

    saveCameraAngle: (name, position, target) => {
      const cam: SavedCamera = {
        id: uid("cam"),
        name: name.trim() || `Ângulo ${(get().project.savedCameras?.length ?? 0) + 1}`,
        position,
        target,
      };
      pushAndUpdate((p) => ({
        ...p,
        savedCameras: [...(p.savedCameras ?? []), cam],
      }));
      set({ statusMessage: `Câmera "${cam.name}" salva!` });
    },

    deleteSavedCamera: (cameraId) =>
      pushAndUpdate((p) => ({
        ...p,
        savedCameras: (p.savedCameras ?? []).filter((c) => c.id !== cameraId),
      })),

    setPendingCameraFlyTo: (cam) => set({ pendingCameraFlyTo: cam }),

    setBlueprintOverlay: (bp) =>
      pushAndUpdate((p) => ({
        ...p,
        blueprint: bp,
      })),

    updateBlueprintOverlay: (patch) =>
      pushAndUpdate((p) =>
        p.blueprint
          ? {
              ...p,
              blueprint: { ...p.blueprint, ...patch },
            }
          : p
      ),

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

    addRoomBlock: ({ label, widthM, depthM, floorMaterialId }) => {
      const w = Math.max(1.8, Math.min(16, roundMeters(widthM, 2)));
      const d = Math.max(1.8, Math.min(16, roundMeters(depthM, 2)));
      let newRoomId = "";

      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => {
          // Calcula posição livre ao lado direito dos cômodos existentes (ou no centro se vazio)
          let originX = -w / 2;
          let originZ = -d / 2;
          if (floor.nodes.length > 0) {
            const maxX = Math.max(...floor.nodes.map((n) => n.x));
            const minZ = Math.min(...floor.nodes.map((n) => n.z));
            originX = roundMeters(maxX + 0.4, 2);
            originZ = roundMeters(minZ, 2);
          }

          const n1 = uid("n");
          const n2 = uid("n");
          const n3 = uid("n");
          const n4 = uid("n");
          const wNorth = uid("w");
          const wEast = uid("w");
          const wSouth = uid("w");
          const wWest = uid("w");

          const newNodes: WallNode[] = [
            { id: n1, x: originX, z: originZ },
            { id: n2, x: roundMeters(originX + w, 2), z: originZ },
            { id: n3, x: roundMeters(originX + w, 2), z: roundMeters(originZ + d, 2) },
            { id: n4, x: originX, z: roundMeters(originZ + d, 2) },
          ];

          const newWalls: Wall[] = [
            { id: wNorth, startNodeId: n1, endNodeId: n2, thickness: 0.16, height: floor.ceilingHeight, materialId: "tinta-neva" },
            { id: wEast, startNodeId: n2, endNodeId: n3, thickness: 0.16, height: floor.ceilingHeight, materialId: "tinta-neva" },
            { id: wSouth, startNodeId: n3, endNodeId: n4, thickness: 0.16, height: floor.ceilingHeight, materialId: "tinta-neva" },
            { id: wWest, startNodeId: n4, endNodeId: n1, thickness: 0.16, height: floor.ceilingHeight, materialId: "tinta-neva" },
          ];

          const newOpenings: WallOpening[] = [
            {
              id: uid("op"),
              wallId: wSouth,
              type: "door",
              offset: roundMeters(w / 2, 2),
              width: Math.min(0.9, w - 0.4),
              height: 2.1,
              sillHeight: 0,
              swing: "right",
            },
            {
              id: uid("op"),
              wallId: wNorth,
              type: "window",
              offset: roundMeters(w / 2, 2),
              width: Math.min(1.5, w - 0.5),
              height: 1.25,
              sillHeight: 0.95,
            },
          ];

          newRoomId = [n1, n2, n3, n4].sort().join("-");

          return {
            ...floor,
            nodes: [...floor.nodes, ...newNodes],
            walls: [...floor.walls, ...newWalls],
            openings: [...floor.openings, ...newOpenings],
            roomOverrides: {
              ...(floor.roomOverrides ?? {}),
              [newRoomId]: { label, floorMaterialId },
            },
          };
        })
      );

      if (newRoomId) {
        set({
          selected: { kind: "room", id: newRoomId },
          activeTool: "select",
          statusMessage: `Cômodo "${label}" (${w}×${d} m) adicionado! Arraste-o no 2D para posicionar.`,
        });
      }
    },

    updateRoomOverride: (roomId, patch) =>
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          roomOverrides: {
            ...(floor.roomOverrides ?? {}),
            [roomId]: {
              ...(floor.roomOverrides?.[roomId] ?? {}),
              ...patch,
            },
          },
        }))
      ),

    moveRoom: (roomId, dx, dz, recordHistory = false) => {
      if (Math.abs(dx) < 1e-4 && Math.abs(dz) < 1e-4) return;
      const apply = (p: ProjectDocument) =>
        updateActiveFloor(p, (floor) => {
          const rooms = detectRooms(floor.walls, floor.nodes);
          const room = rooms.find((r) => r.id === roomId);
          if (!room) return floor;
          const nodeSet = new Set(room.nodeIds);

          const nextNodes = floor.nodes.map((n) =>
            nodeSet.has(n.id)
              ? { ...n, x: roundMeters(n.x + dx), z: roundMeters(n.z + dz) }
              : n
          );

          // Move também móveis localizados dentro do cômodo arrastado
          const nextFurniture = floor.furniture.map((f) =>
            pointInPolygon({ x: f.x, z: f.z }, room.polygon)
              ? { ...f, x: roundMeters(f.x + dx), z: roundMeters(f.z + dz) }
              : f
          );

          return {
            ...floor,
            nodes: nextNodes,
            furniture: nextFurniture,
          };
        });

      if (recordHistory) pushAndUpdate(apply);
      else set((s) => ({ project: apply(s.project) }));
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

    addStairAt: (pos, type = "straight") => {
      const id = uid("stair");
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => {
          const stair: Staircase = {
            id,
            type,
            x: roundMeters(pos.x),
            z: roundMeters(pos.z),
            rotationY: 0,
            width: 1.0,
            length: type === "straight" ? 3.2 : 2.4,
            height: floor.ceilingHeight,
            steps: 15,
            materialId: "madeira-carvalho",
          };
          return {
            ...floor,
            stairs: [...(floor.stairs ?? []), stair],
          };
        })
      );
      set({
        selected: { kind: "stair", id },
        activeTool: "select",
        statusMessage: "Escada 3D paramétrica inserida! Ajuste tipo e degraus em Propriedades.",
      });
    },

    moveStair: (stairId, pos, recordHistory = false) => {
      const apply = (p: ProjectDocument) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          stairs: (floor.stairs ?? []).map((st) =>
            st.id === stairId
              ? { ...st, x: roundMeters(pos.x), z: roundMeters(pos.z) }
              : st
          ),
        }));
      if (recordHistory) pushAndUpdate(apply);
      else set((s) => ({ project: apply(s.project) }));
    },

    updateStair: (stairId, patch) =>
      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          stairs: (floor.stairs ?? []).map((st) =>
            st.id === stairId ? { ...st, ...patch } : st
          ),
        }))
      ),

    addOpeningOnWall: (wallId, offset, type, openingStyle = "standard") => {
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
              openingStyle,
              offset,
              width:
                openingStyle === "sliding_glass"
                  ? 1.8
                  : openingStyle === "double_door"
                  ? 1.6
                  : 0.9,
              height: 2.1,
              sillHeight: 0,
              swing: "right",
            }
          : {
              wallId,
              type: "window",
              openingStyle,
              offset,
              width: openingStyle === "floor_to_ceiling" ? 2.0 : 1.5,
              height: openingStyle === "floor_to_ceiling" ? 2.3 : 1.2,
              sillHeight: openingStyle === "floor_to_ceiling" ? 0.1 : 1.0,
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
      let stackedOn: string | undefined;

      pushAndUpdate((p) =>
        updateActiveFloor(p, (floor) => {
          const support = computeSupportElevation(
            pos,
            item.width,
            item.depth,
            item.id,
            floor.furniture
          );
          stackedOn = support.supporterName;
          const placed: PlacedFurniture = {
            id,
            catalogId: item.id,
            name: item.name,
            x: roundMeters(pos.x),
            z: roundMeters(pos.z),
            y: support.y,
            rotationY: 0,
            width: item.width,
            depth: item.depth,
            height: item.height,
            cabinetSpec:
              item.id === "armario-planejado" ? { ...DEFAULT_CABINET_SPEC } : undefined,
          };
          return {
            ...floor,
            furniture: [...floor.furniture, placed],
          };
        })
      );
      set({
        selected: { kind: "furniture", id },
        activeTool: "select",
        statusMessage: stackedOn
          ? `${item.name} apoiado automaticamente sobre ${stackedOn}.`
          : `${item.name} inserido no projeto 2D e 3D.`,
      });
    },

    addCustomGlbFurniture: (name, glbUrl, width = 1.0, depth = 1.0, height = 1.0) => {
      const id = uid("glb");
      const placed: PlacedFurniture = {
        id,
        catalogId: "custom-glb",
        name: name.trim() || "Modelo 3D (.GLB)",
        x: 0,
        z: 0,
        y: 0,
        rotationY: 0,
        width,
        depth,
        height,
        customGlbUrl: glbUrl,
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
        statusMessage: `Modelo .GLB "${placed.name}" carregado no projeto 3D.`,
      });
    },

    moveFurniture: (id, pos, recordHistory = false) => {
      const apply = (p: ProjectDocument) =>
        updateActiveFloor(p, (floor) => ({
          ...floor,
          furniture: floor.furniture.map((f) => {
            if (f.id !== id) return f;
            const support = computeSupportElevation(
              pos,
              f.width,
              f.depth,
              f.catalogId,
              floor.furniture,
              f.id
            );
            return {
              ...f,
              x: roundMeters(pos.x),
              z: roundMeters(pos.z),
              y: support.y,
            };
          }),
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
          if (sel.kind === "stair") {
            return {
              ...floor,
              stairs: (floor.stairs ?? []).filter((st) => st.id !== sel.id),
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
        statusMessage: `Ambiente "${roomLabel}" reconstruído em 2D e 3D editáveis.`,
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
        const rawLib = window.localStorage.getItem(LIBRARY_KEY);
        const rawProj = window.localStorage.getItem(STORAGE_KEY);
        let library: ProjectDocument[] = [
          createContemporaryApartmentProject(),
          createVillaWithPoolProject(),
        ];
        if (rawLib) {
          const parsedLib = JSON.parse(rawLib) as ProjectDocument[];
          if (Array.isArray(parsedLib) && parsedLib.length > 0) {
            library = parsedLib;
          }
        }
        if (rawProj) {
          const parsed = JSON.parse(rawProj) as ProjectDocument;
          if (parsed && Array.isArray(parsed.floors) && parsed.floors.length > 0) {
            set({
              project: parsed,
              savedProjects: upsertProjectInList(library, parsed),
            });
            return;
          }
        }
        set({ savedProjects: library });
      } catch {
        // Mantém estado padrão
      }
    },

    saveToLocalStorage: () => {
      const state = get();
      const nextLib = upsertProjectInList(state.savedProjects, state.project);
      set({
        savedProjects: nextLib,
        statusMessage: "Projeto salvo em Meus Projetos (armazenamento local).",
      });
      persistLibrary(state.project, nextLib);
    },
  };
});
