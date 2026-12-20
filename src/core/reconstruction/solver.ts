import type {
  MeasurementSource,
  OpeningType,
  Wall,
  WallNode,
  WallOpening,
} from "@/core/geometry/types";
import { roundMeters } from "@/core/geometry/engine";

export type WallSide = "norte" | "sul" | "leste" | "oeste";

export interface CalibratedOpeningSpec {
  id: string;
  side: WallSide;
  type: OpeningType;
  widthM: number;
  heightM: number;
  sillHeightM: number;
  distanceFromCornerM: number;
  source: MeasurementSource;
}

export interface RoomCalibrationInput {
  roomLabel: string;
  widthM: number;
  depthM: number;
  ceilingHeightM: number;
  wallThicknessM: number;
  measurementSource: MeasurementSource;
  wallMaterialId: string;
  floorMaterialId: string;
  openings: CalibratedOpeningSpec[];
}

export interface ReconstructedRoomGeometry {
  nodes: WallNode[];
  walls: Wall[];
  openings: WallOpening[];
  areaM2: number;
}

/**
 * Converte dimensões calibradas de um ambiente real fotografado/escaneado
 * em geometria arquitetônica 100% editável (nós, paredes conectadas e aberturas vinculadas)
 * pronta para edição imediata no 2D e 3D.
 */
export function buildEditableRoomFromCalibration(
  input: RoomCalibrationInput
): ReconstructedRoomGeometry {
  const w = Math.max(1.5, Math.min(25, roundMeters(input.widthM, 2)));
  const d = Math.max(1.5, Math.min(25, roundMeters(input.depthM, 2)));
  const h = Math.max(2.0, Math.min(6.0, roundMeters(input.ceilingHeightM, 2)));
  const th = Math.max(0.09, Math.min(0.4, roundMeters(input.wallThicknessM, 2)));

  const hw = roundMeters(w / 2, 3);
  const hd = roundMeters(d / 2, 3);
  const suffix = Math.random().toString(36).slice(2, 6);

  const nodes: WallNode[] = [
    { id: `rc-n1-${suffix}`, x: -hw, z: -hd },
    { id: `rc-n2-${suffix}`, x: hw, z: -hd },
    { id: `rc-n3-${suffix}`, x: hw, z: hd },
    { id: `rc-n4-${suffix}`, x: -hw, z: hd },
  ];

  const wallBySide: Record<WallSide, Wall> = {
    norte: {
      id: `rc-w-norte-${suffix}`,
      startNodeId: nodes[0].id,
      endNodeId: nodes[1].id,
      thickness: th,
      height: h,
      materialId: input.wallMaterialId,
    },
    leste: {
      id: `rc-w-leste-${suffix}`,
      startNodeId: nodes[1].id,
      endNodeId: nodes[2].id,
      thickness: th,
      height: h,
      materialId: input.wallMaterialId,
    },
    sul: {
      id: `rc-w-sul-${suffix}`,
      startNodeId: nodes[2].id,
      endNodeId: nodes[3].id,
      thickness: th,
      height: h,
      materialId: input.wallMaterialId,
    },
    oeste: {
      id: `rc-w-oeste-${suffix}`,
      startNodeId: nodes[3].id,
      endNodeId: nodes[0].id,
      thickness: th,
      height: h,
      materialId: input.wallMaterialId,
    },
  };

  const walls = [
    wallBySide.norte,
    wallBySide.leste,
    wallBySide.sul,
    wallBySide.oeste,
  ];

  const openings: WallOpening[] = input.openings.map((op, index) => {
    const targetWall = wallBySide[op.side];
    const sideLen = op.side === "norte" || op.side === "sul" ? w : d;
    const width = Math.min(Math.max(0.5, op.widthM), sideLen - 0.3);
    const sillHeight = op.type === "door" ? 0 : Math.max(0, op.sillHeightM);
    const height = Math.min(
      Math.max(0.5, op.heightM),
      Math.max(0.5, h - sillHeight - 0.1)
    );
    const centerOffset = roundMeters(
      Math.max(
        width / 2 + 0.15,
        Math.min(sideLen - width / 2 - 0.15, op.distanceFromCornerM + width / 2)
      ),
      2
    );

    return {
      id: `rc-op-${index + 1}-${suffix}`,
      wallId: targetWall.id,
      type: op.type,
      offset: centerOffset,
      width: roundMeters(width, 2),
      height: roundMeters(height, 2),
      sillHeight: roundMeters(sillHeight, 2),
      swing: op.type === "door" ? "right" : undefined,
    };
  });

  return {
    nodes,
    walls,
    openings,
    areaM2: roundMeters(w * d, 2),
  };
}
