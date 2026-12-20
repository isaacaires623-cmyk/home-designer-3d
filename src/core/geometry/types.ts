export interface Vec2 {
  x: number;
  z: number;
}

export interface WallNode {
  id: string;
  x: number;
  z: number;
}

export interface Wall {
  id: string;
  startNodeId: string;
  endNodeId: string;
  /** Espessura real em metros (ex.: 0.15 m) */
  thickness: number;
  /** Altura real em metros (ex.: 2.80 m) */
  height: number;
  materialId: string;
}

export type OpeningType = "door" | "window";

export interface WallOpening {
  id: string;
  wallId: string;
  type: OpeningType;
  /** Distância em metros a partir do nó inicial até o centro da abertura */
  offset: number;
  /** Largura real em metros */
  width: number;
  /** Altura real em metros */
  height: number;
  /** Altura do peitoril em metros (0 para portas) */
  sillHeight: number;
  /** Lado de abertura da folha */
  swing?: "left" | "right";
}

export type PillarShape = "square" | "round";

export interface Pillar {
  id: string;
  x: number;
  z: number;
  /** Largura / diâmetro em metros */
  width: number;
  /** Profundidade em metros */
  depth: number;
  /** Altura em metros */
  height: number;
  shape: PillarShape;
  materialId: string;
}

export interface CustomCabinetSpec {
  doors: number;
  hasCountertop: boolean;
  countertopColor: string;
  frontColor: string;
}

export interface PlacedFurniture {
  id: string;
  catalogId: string;
  name: string;
  x: number;
  z: number;
  y: number;
  /** Rotação em radianos no eixo Y */
  rotationY: number;
  width: number;
  depth: number;
  height: number;
  colorOverride?: string;
  cabinetSpec?: CustomCabinetSpec;
}

export type RoofStyle = "platibanda" | "duas_aguas" | "quatro_aguas";

export interface RoofConfig {
  enabled: boolean;
  style: RoofStyle;
  overhang: number;
  pitchHeight: number;
  color: string;
}

export type MeasurementSource =
  | "estimated_image"
  | "sensor_measured"
  | "manual_input"
  | "user_confirmed";

export interface ReferenceCapture {
  id: string;
  roomLabel: string;
  imageDataUrl: string;
  capturedAt: string;
  measurementSource: MeasurementSource;
  dimensionsM: { width: number; depth: number; height: number };
}

export interface RoomOverride {
  label?: string;
  floorMaterialId?: string;
}

export interface Floor {
  id: string;
  name: string;
  levelIndex: number;
  elevation: number;
  ceilingHeight: number;
  floorMaterialId: string;
  nodes: WallNode[];
  walls: Wall[];
  openings: WallOpening[];
  pillars?: Pillar[];
  furniture: PlacedFurniture[];
  roomOverrides?: Record<string, RoomOverride>;
}

export interface DetectedRoom {
  id: string;
  nodeIds: string[];
  polygon: Vec2[];
  areaM2: number;
  perimeterM: number;
  centroid: Vec2;
  label: string;
}

export interface ProjectMetrics {
  totalFloorAreaM2: number;
  totalWallLengthM: number;
  grossWallAreaM2: number;
  openingsAreaM2: number;
  netWallAreaM2: number;
  wallCount: number;
  roomCount: number;
  doorCount: number;
  windowCount: number;
  pillarCount: number;
  furnitureCount: number;
}

export interface ProjectDocument {
  id: string;
  name: string;
  schemaVersion: number;
  updatedAt: string;
  lotWidth: number;
  lotDepth: number;
  floors: Floor[];
  activeFloorId: string;
  /** Hora solar entre 6 (amanhecer) e 22 (noite) */
  sunHour: number;
  interiorLightsOn: boolean;
  showCeiling: boolean;
  roof?: RoofConfig;
  referenceCaptures?: ReferenceCapture[];
}

export type EditorTool =
  | "select"
  | "wall"
  | "door"
  | "window"
  | "pillar"
  | "furniture";
export type ViewMode = "split" | "2d" | "3d";
export type CameraMode = "orbit" | "top" | "walk";

export type SelectedEntity =
  | { kind: "wall"; id: string }
  | { kind: "opening"; id: string }
  | { kind: "pillar"; id: string }
  | { kind: "furniture"; id: string }
  | { kind: "room"; id: string }
  | { kind: "node"; id: string }
  | null;
