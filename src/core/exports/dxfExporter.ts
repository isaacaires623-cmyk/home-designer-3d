import type { Floor } from "@/core/geometry/types";
import {
  detectRooms,
  getWallEndpoints,
  wallAngle,
  wallCorners2D,
  wallLength,
} from "@/core/geometry/engine";

function f(n: number): string {
  return Number.isFinite(n) ? n.toFixed(4) : "0.0000";
}

function dxfLine(layer: string, x1: number, y1: number, x2: number, y2: number): string {
  return [
    "0",
    "LINE",
    "8",
    layer,
    "10",
    f(x1),
    "20",
    f(-y1),
    "30",
    "0.0",
    "11",
    f(x2),
    "21",
    f(-y2),
    "31",
    "0.0",
  ].join("\n");
}

function dxfText(layer: string, x: number, y: number, height: number, text: string): string {
  return [
    "0",
    "TEXT",
    "8",
    layer,
    "10",
    f(x),
    "20",
    f(-y),
    "30",
    "0.0",
    "40",
    f(height),
    "1",
    text,
  ].join("\n");
}

function dxfCircle(layer: string, cx: number, cy: number, radius: number): string {
  return [
    "0",
    "CIRCLE",
    "8",
    layer,
    "10",
    f(cx),
    "20",
    f(-cy),
    "30",
    "0.0",
    "40",
    f(radius),
  ].join("\n");
}

/**
 * Gera um arquivo DXF ASCII R12/AutoCAD válido em metros reais, organizado
 * em camadas técnicas (WALLS, OPENINGS, PILLARS, FURNITURE, ROOMS).
 */
export function generateFloorDXF(floor: Floor): string {
  const entities: string[] = [];

  // 1. Paredes (polígonos de contorno com espessura real)
  for (const wall of floor.walls) {
    const corners = wallCorners2D(wall, floor.nodes);
    if (!corners || corners.length !== 4) continue;
    for (let i = 0; i < 4; i++) {
      const a = corners[i];
      const b = corners[(i + 1) % 4];
      entities.push(dxfLine("WALLS", a.x, a.z, b.x, b.z));
    }
  }

  // 2. Portas e Janelas
  for (const op of floor.openings) {
    const wall = floor.walls.find((w) => w.id === op.wallId);
    if (!wall) continue;
    const pts = getWallEndpoints(wall, floor.nodes);
    if (!pts) continue;
    const len = wallLength(wall, floor.nodes);
    if (len < 0.01) continue;

    const angle = wallAngle(wall, floor.nodes);
    const ux = Math.cos(angle);
    const uz = Math.sin(angle);
    const t = op.offset / len;
    const cx = pts.start.x + (pts.end.x - pts.start.x) * t;
    const cz = pts.start.z + (pts.end.z - pts.start.z) * t;

    const x1 = cx - ux * (op.width / 2);
    const z1 = cz - uz * (op.width / 2);
    const x2 = cx + ux * (op.width / 2);
    const z2 = cz + uz * (op.width / 2);
    entities.push(dxfLine("OPENINGS", x1, z1, x2, z2));
  }

  // 3. Pilares estruturais
  for (const pillar of floor.pillars ?? []) {
    if (pillar.shape === "round") {
      entities.push(dxfCircle("PILLARS", pillar.x, pillar.z, pillar.width / 2));
    } else {
      const hw = pillar.width / 2;
      const hd = pillar.depth / 2;
      entities.push(dxfLine("PILLARS", pillar.x - hw, pillar.z - hd, pillar.x + hw, pillar.z - hd));
      entities.push(dxfLine("PILLARS", pillar.x + hw, pillar.z - hd, pillar.x + hw, pillar.z + hd));
      entities.push(dxfLine("PILLARS", pillar.x + hw, pillar.z + hd, pillar.x - hw, pillar.z + hd));
      entities.push(dxfLine("PILLARS", pillar.x - hw, pillar.z + hd, pillar.x - hw, pillar.z - hd));
    }
  }

  // 4. Mobiliário (retângulo rotacionado em metros)
  for (const item of floor.furniture) {
    const hw = item.width / 2;
    const hd = item.depth / 2;
    const cos = Math.cos(-item.rotationY);
    const sin = Math.sin(-item.rotationY);
    const localPts = [
      { x: -hw, z: -hd },
      { x: hw, z: -hd },
      { x: hw, z: hd },
      { x: -hw, z: hd },
    ].map((p) => ({
      x: item.x + p.x * cos - p.z * sin,
      z: item.z + p.x * sin + p.z * cos,
    }));

    for (let i = 0; i < 4; i++) {
      const a = localPts[i];
      const b = localPts[(i + 1) % 4];
      entities.push(dxfLine("FURNITURE", a.x, a.z, b.x, b.z));
    }
  }

  // 5. Textos de Cômodos e Áreas
  const rooms = detectRooms(floor.walls, floor.nodes);
  for (const room of rooms) {
    entities.push(
      dxfText(
        "ROOMS",
        room.centroid.x,
        room.centroid.z,
        0.22,
        `${room.label} (${room.areaM2.toFixed(2)} m2)`
      )
    );
  }

  return [
    "0",
    "SECTION",
    "2",
    "HEADER",
    "9",
    "$INSUNITS",
    "70",
    "6", // 6 = Metros
    "0",
    "ENDSEC",
    "0",
    "SECTION",
    "2",
    "ENTITIES",
    ...entities,
    "0",
    "ENDSEC",
    "0",
    "EOF",
    "",
  ].join("\n");
}

export function validateDXFContent(dxf: string): {
  valid: boolean;
  entityCount: number;
} {
  const hasHeader = dxf.includes("SECTION\n2\nHEADER");
  const hasEntities = dxf.includes("SECTION\n2\nENTITIES");
  const hasEof = dxf.trimEnd().endsWith("EOF");
  const entityMatches = dxf.match(/\n0\n(LINE|TEXT|CIRCLE)\n/g) ?? [];
  return {
    valid: hasHeader && hasEntities && hasEof,
    entityCount: entityMatches.length,
  };
}
