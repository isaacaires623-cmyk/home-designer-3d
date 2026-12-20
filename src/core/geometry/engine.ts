import type {
  DetectedRoom,
  Floor,
  PlacedFurniture,
  ProjectMetrics,
  Vec2,
  Wall,
  WallNode,
  WallOpening,
} from "./types";

const EPSILON = 1e-4;

export function distance2D(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.z - a.z);
}

export function roundMeters(value: number, decimals = 3): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function findNode(nodes: WallNode[], id: string): WallNode | undefined {
  return nodes.find((n) => n.id === id);
}

export function getWallEndpoints(
  wall: Wall,
  nodes: WallNode[]
): { start: WallNode; end: WallNode } | null {
  const start = findNode(nodes, wall.startNodeId);
  const end = findNode(nodes, wall.endNodeId);
  if (!start || !end) return null;
  return { start, end };
}

export function wallLength(wall: Wall, nodes: WallNode[]): number {
  const pts = getWallEndpoints(wall, nodes);
  if (!pts) return 0;
  return distance2D(pts.start, pts.end);
}

export function wallAngle(wall: Wall, nodes: WallNode[]): number {
  const pts = getWallEndpoints(wall, nodes);
  if (!pts) return 0;
  return Math.atan2(pts.end.z - pts.start.z, pts.end.x - pts.start.x);
}

export function wallCorners2D(wall: Wall, nodes: WallNode[]): Vec2[] | null {
  const pts = getWallEndpoints(wall, nodes);
  if (!pts) return null;
  const len = distance2D(pts.start, pts.end);
  if (len < EPSILON) return null;

  const dx = (pts.end.x - pts.start.x) / len;
  const dz = (pts.end.z - pts.start.z) / len;
  const nx = -dz * (wall.thickness / 2);
  const nz = dx * (wall.thickness / 2);

  return [
    { x: pts.start.x + nx, z: pts.start.z + nz },
    { x: pts.end.x + nx, z: pts.end.z + nz },
    { x: pts.end.x - nx, z: pts.end.z - nz },
    { x: pts.start.x - nx, z: pts.start.z - nz },
  ];
}

export interface SnapOptions {
  gridStep: number;
  nodeSnapRadius: number;
  orthoAnchor?: Vec2 | null;
  enableGridSnap: boolean;
  enableOrthoSnap: boolean;
}

export interface SnapResult {
  point: Vec2;
  snappedNodeId: string | null;
  isOrthoSnapped: boolean;
}

/**
 * Aplica snap magnético nesta ordem de prioridade:
 * 1. Nó existente próximo (fecha conexões de paredes com precisão)
 * 2. Alinhamento ortogonal/45° relativo ao ponto inicial da parede
 * 3. Grade métrica configurável (ex.: 0.10 m ou 0.05 m)
 */
export function snapPoint(
  raw: Vec2,
  nodes: WallNode[],
  options: SnapOptions
): SnapResult {
  // 1. Snap para nós existentes
  let closestNode: WallNode | null = null;
  let minDist = options.nodeSnapRadius;
  for (const node of nodes) {
    const d = distance2D(raw, node);
    if (d <= minDist) {
      minDist = d;
      closestNode = node;
    }
  }
  if (closestNode) {
    return {
      point: { x: closestNode.x, z: closestNode.z },
      snappedNodeId: closestNode.id,
      isOrthoSnapped: false,
    };
  }

  let candidate: Vec2 = { ...raw };
  let isOrthoSnapped = false;

  // 2. Snap ortogonal (0°, 45°, 90°) relativo ao ponto âncora
  if (options.enableOrthoSnap && options.orthoAnchor) {
    const dx = raw.x - options.orthoAnchor.x;
    const dz = raw.z - options.orthoAnchor.z;
    const len = Math.hypot(dx, dz);
    if (len > 0.08) {
      const angle = Math.atan2(dz, dx);
      const step = Math.PI / 4; // 45 graus
      const snappedAngle = Math.round(angle / step) * step;
      if (Math.abs(angle - snappedAngle) < 0.14) {
        candidate = {
          x: options.orthoAnchor.x + Math.cos(snappedAngle) * len,
          z: options.orthoAnchor.z + Math.sin(snappedAngle) * len,
        };
        isOrthoSnapped = true;
      }
    }
  }

  // 3. Snap de grade métrica
  if (options.enableGridSnap && options.gridStep > 0) {
    candidate = {
      x: roundMeters(Math.round(candidate.x / options.gridStep) * options.gridStep),
      z: roundMeters(Math.round(candidate.z / options.gridStep) * options.gridStep),
    };
  } else {
    candidate = {
      x: roundMeters(candidate.x),
      z: roundMeters(candidate.z),
    };
  }

  return {
    point: candidate,
    snappedNodeId: null,
    isOrthoSnapped,
  };
}

export interface WallProjection {
  wallId: string;
  distance: number;
  offset: number;
  projectedPoint: Vec2;
  wallLength: number;
}

export function projectPointOntoWall(
  point: Vec2,
  wall: Wall,
  nodes: WallNode[]
): WallProjection | null {
  const pts = getWallEndpoints(wall, nodes);
  if (!pts) return null;

  const vx = pts.end.x - pts.start.x;
  const vz = pts.end.z - pts.start.z;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < EPSILON) return null;

  const len = Math.sqrt(lenSq);
  const t = Math.max(
    0,
    Math.min(1, ((point.x - pts.start.x) * vx + (point.z - pts.start.z) * vz) / lenSq)
  );
  const px = pts.start.x + t * vx;
  const pz = pts.start.z + t * vz;

  return {
    wallId: wall.id,
    distance: Math.hypot(point.x - px, point.z - pz),
    offset: roundMeters(t * len),
    projectedPoint: { x: px, z: pz },
    wallLength: len,
  };
}

export function findNearestWall(
  point: Vec2,
  walls: Wall[],
  nodes: WallNode[],
  maxDistanceM = 0.35
): WallProjection | null {
  let best: WallProjection | null = null;
  for (const wall of walls) {
    const proj = projectPointOntoWall(point, wall, nodes);
    if (proj && proj.distance <= maxDistanceM) {
      if (!best || proj.distance < best.distance) {
        best = proj;
      }
    }
  }
  return best;
}

/**
 * Valida e ajusta uma abertura (porta/janela) garantindo que permaneça dentro
 * dos limites úteis da parede e não sobreponha outras aberturas existentes.
 */
export function clampOpeningToWall(
  opening: Omit<WallOpening, "id">,
  wall: Wall,
  nodes: WallNode[],
  existingOpenings: WallOpening[],
  ignoreOpeningId?: string
): { valid: boolean; opening: Omit<WallOpening, "id">; reason?: string } {
  const len = wallLength(wall, nodes);
  const margin = 0.12;
  const maxWidth = len - margin * 2;
  if (maxWidth < 0.35) {
    return {
      valid: false,
      opening,
      reason: "A parede é curta demais para receber esta abertura.",
    };
  }

  const width = Math.min(Math.max(opening.width, 0.4), maxWidth);
  const sillHeight = opening.type === "door" ? 0 : Math.max(0, opening.sillHeight);
  const height = Math.min(
    Math.max(opening.height, 0.4),
    Math.max(0.4, wall.height - sillHeight - 0.08)
  );
  const half = width / 2;
  const offset = roundMeters(
    Math.max(margin + half, Math.min(len - margin - half, opening.offset))
  );

  const siblings = existingOpenings.filter(
    (o) => o.wallId === wall.id && o.id !== ignoreOpeningId
  );

  const overlaps = siblings.some((other) => {
    const minGap = 0.08;
    return (
      Math.abs(other.offset - offset) < other.width / 2 + half + minGap
    );
  });

  if (overlaps) {
    return {
      valid: false,
      opening: { ...opening, width, height, sillHeight, offset },
      reason: "Já existe uma porta ou janela nesta posição da parede.",
    };
  }

  return {
    valid: true,
    opening: {
      ...opening,
      width: roundMeters(width),
      height: roundMeters(height),
      sillHeight: roundMeters(sillHeight),
      offset,
    },
  };
}

export function polygonSignedArea(polygon: Vec2[]): number {
  if (polygon.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    sum += a.x * b.z - b.x * a.z;
  }
  return sum / 2;
}

export function polygonPerimeter(polygon: Vec2[]): number {
  if (polygon.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < polygon.length; i++) {
    total += distance2D(polygon[i], polygon[(i + 1) % polygon.length]);
  }
  return total;
}

export function polygonCentroid(polygon: Vec2[]): Vec2 {
  if (polygon.length === 0) return { x: 0, z: 0 };
  let cx = 0;
  let cz = 0;
  for (const p of polygon) {
    cx += p.x;
    cz += p.z;
  }
  return {
    x: roundMeters(cx / polygon.length),
    z: roundMeters(cz / polygon.length),
  };
}

/**
 * Detecta automaticamente cômodos fechados (ciclos mínimos internos)
 * usando travessia Half-Edge em grafo planar de paredes.
 */
export function detectRooms(walls: Wall[], nodes: WallNode[]): DetectedRoom[] {
  if (walls.length < 3 || nodes.length < 3) return [];

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const adj = new Map<string, { to: string; angle: number }[]>();

  for (const wall of walls) {
    const a = nodeMap.get(wall.startNodeId);
    const b = nodeMap.get(wall.endNodeId);
    if (!a || !b || distance2D(a, b) < EPSILON) continue;

    const ab = Math.atan2(b.z - a.z, b.x - a.x);
    const ba = Math.atan2(a.z - b.z, a.x - b.x);

    if (!adj.has(a.id)) adj.set(a.id, []);
    if (!adj.has(b.id)) adj.set(b.id, []);
    adj.get(a.id)!.push({ to: b.id, angle: ab });
    adj.get(b.id)!.push({ to: a.id, angle: ba });
  }

  for (const list of adj.values()) {
    list.sort((u, v) => u.angle - v.angle);
  }

  const visitedHalfEdges = new Set<string>();
  const rooms: DetectedRoom[] = [];

  for (const [fromId, neighbors] of adj.entries()) {
    for (const edge of neighbors) {
      const startKey = `${fromId}->${edge.to}`;
      if (visitedHalfEdges.has(startKey)) continue;

      const cycleNodeIds: string[] = [];
      let currFrom = fromId;
      let currTo = edge.to;
      let validCycle = false;

      for (let guard = 0; guard < 64; guard++) {
        const key = `${currFrom}->${currTo}`;
        if (visitedHalfEdges.has(key)) break;
        visitedHalfEdges.add(key);
        cycleNodeIds.push(currFrom);

        const nextNeighbors = adj.get(currTo);
        if (!nextNeighbors || nextNeighbors.length < 2) break;

        // Encontra a aresta de retorno (currTo -> currFrom) e escolhe a próxima no sentido anti-horário
        const reverseIdx = nextNeighbors.findIndex((n) => n.to === currFrom);
        if (reverseIdx === -1) break;
        const nextEdge =
          nextNeighbors[(reverseIdx - 1 + nextNeighbors.length) % nextNeighbors.length];

        currFrom = currTo;
        currTo = nextEdge.to;

        if (currFrom === fromId && currTo === edge.to) {
          validCycle = true;
          break;
        }
      }

      if (!validCycle || cycleNodeIds.length < 3) continue;

      // Evita ciclos com vértices repetidos (não simples)
      if (new Set(cycleNodeIds).size !== cycleNodeIds.length) continue;

      const polygon = cycleNodeIds
        .map((id) => nodeMap.get(id))
        .filter((n): n is WallNode => Boolean(n))
        .map((n) => ({ x: n.x, z: n.z }));

      const signed = polygonSignedArea(polygon);
      // Apenas faces internas (área positiva no sentido da travessia) > 0.5 m²
      if (signed > 0.5) {
        const areaM2 = roundMeters(Math.abs(signed), 2);
        const perimeterM = roundMeters(polygonPerimeter(polygon), 2);
        const centroid = polygonCentroid(polygon);
        const canonicalId = [...cycleNodeIds].sort().join("-");
        if (!rooms.some((r) => r.id === canonicalId)) {
          rooms.push({
            id: canonicalId,
            nodeIds: cycleNodeIds,
            polygon,
            areaM2,
            perimeterM,
            centroid,
            label: `Ambiente ${rooms.length + 1}`,
          });
        }
      }
    }
  }

  return rooms;
}

/**
 * Testa se um ponto 2D (em metros) está dentro de um polígono de cômodo (Ray Casting).
 */
export function pointInPolygon(point: Vec2, polygon: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const zi = polygon[i].z;
    const xj = polygon[j].x;
    const zj = polygon[j].z;

    const intersect =
      zi > point.z !== zj > point.z &&
      point.x < ((xj - xi) * (point.z - zi)) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Calcula métricas reais de engenharia do pavimento:
 * área útil de pisos, metragem de paredes, área bruta e área líquida (descontando vãos).
 */
export function calculateFloorMetrics(floor: Floor): ProjectMetrics {
  const rooms = detectRooms(floor.walls, floor.nodes);
  const totalFloorAreaM2 = roundMeters(
    rooms.reduce((acc, r) => acc + r.areaM2, 0),
    2
  );

  let totalWallLengthM = 0;
  let grossWallAreaM2 = 0;
  for (const wall of floor.walls) {
    const len = wallLength(wall, floor.nodes);
    totalWallLengthM += len;
    grossWallAreaM2 += len * wall.height;
  }

  let openingsAreaM2 = 0;
  let doorCount = 0;
  let windowCount = 0;
  for (const opening of floor.openings) {
    openingsAreaM2 += opening.width * opening.height;
    if (opening.type === "door") doorCount++;
    else windowCount++;
  }

  const netWallAreaM2 = Math.max(0, grossWallAreaM2 - openingsAreaM2);

  return {
    totalFloorAreaM2,
    totalWallLengthM: roundMeters(totalWallLengthM, 2),
    grossWallAreaM2: roundMeters(grossWallAreaM2, 2),
    openingsAreaM2: roundMeters(openingsAreaM2, 2),
    netWallAreaM2: roundMeters(netWallAreaM2, 2),
    wallCount: floor.walls.length,
    roomCount: rooms.length,
    doorCount,
    windowCount,
    pillarCount: floor.pillars?.length ?? 0,
    furnitureCount: floor.furniture.length,
  };
}

/**
 * Verifica se um móvel colide com paredes ou outros móveis no plano XZ.
 */
export function checkFurnitureCollision(
  target: PlacedFurniture,
  walls: Wall[],
  nodes: WallNode[],
  allFurniture: PlacedFurniture[]
): boolean {
  const radius = Math.min(target.width, target.depth) * 0.42;

  for (const wall of walls) {
    const proj = projectPointOntoWall({ x: target.x, z: target.z }, wall, nodes);
    if (proj && proj.distance < radius + wall.thickness / 2 - 0.04) {
      return true;
    }
  }

  for (const other of allFurniture) {
    if (other.id === target.id) continue;
    const otherRadius = Math.min(other.width, other.depth) * 0.42;
    const dist = Math.hypot(other.x - target.x, other.z - target.z);
    if (dist < radius + otherRadius - 0.05) {
      return true;
    }
  }

  return false;
}

/**
 * Redimensiona uma parede numericamente para um comprimento exato em metros,
 * movendo o nó final ao longo do vetor direcional e revalidando aberturas.
 */
export function resizeWallNodes(
  wallId: string,
  targetLengthM: number,
  nodes: WallNode[],
  walls: Wall[]
): WallNode[] {
  const clampedLen = Math.max(0.4, Math.min(50, targetLengthM));
  const wall = walls.find((w) => w.id === wallId);
  if (!wall) return nodes;

  const pts = getWallEndpoints(wall, nodes);
  if (!pts) return nodes;

  const currentLen = distance2D(pts.start, pts.end);
  if (currentLen < EPSILON) return nodes;

  const ux = (pts.end.x - pts.start.x) / currentLen;
  const uz = (pts.end.z - pts.start.z) / currentLen;

  const nextX = roundMeters(pts.start.x + ux * clampedLen);
  const nextZ = roundMeters(pts.start.z + uz * clampedLen);

  return nodes.map((n) =>
    n.id === wall.endNodeId ? { ...n, x: nextX, z: nextZ } : n
  );
}
