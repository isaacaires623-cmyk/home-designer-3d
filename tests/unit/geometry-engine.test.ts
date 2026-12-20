import { describe, it, expect } from "vitest";
import {
  calculateFloorMetrics,
  checkFurnitureCollision,
  clampOpeningToWall,
  detectRooms,
  resizeWallNodes,
  snapPoint,
  wallLength,
} from "@/core/geometry/engine";
import { createContemporaryApartmentProject } from "@/core/project/templates";
import type { Wall, WallNode, WallOpening } from "@/core/geometry/types";

describe("Motor Geométrico em Metros (src/core/geometry/engine.ts)", () => {
  it("calcula comprimento real de parede e redimensiona numericamente com precisão", () => {
    const nodes: WallNode[] = [
      { id: "a", x: 0, z: 0 },
      { id: "b", x: 4, z: 0 },
    ];
    const walls: Wall[] = [
      { id: "w1", startNodeId: "a", endNodeId: "b", thickness: 0.15, height: 2.8, materialId: "tinta-neva" },
    ];

    expect(wallLength(walls[0], nodes)).toBe(4);
    const resizedNodes = resizeWallNodes("w1", 6.25, nodes, walls);
    expect(wallLength(walls[0], resizedNodes)).toBeCloseTo(6.25, 3);
  });

  it("prioriza snap magnético de nós sobre a grade métrica", () => {
    const nodes: WallNode[] = [{ id: "n1", x: 2.0, z: 3.0 }];
    const res = snapPoint({ x: 2.08, z: 2.94 }, nodes, {
      gridStep: 0.1,
      nodeSnapRadius: 0.2,
      enableGridSnap: true,
      enableOrthoSnap: true,
    });
    expect(res.snappedNodeId).toBe("n1");
    expect(res.point).toEqual({ x: 2.0, z: 3.0 });
  });

  it("impede sobreposição de portas e janelas na mesma parede", () => {
    const nodes: WallNode[] = [
      { id: "a", x: 0, z: 0 },
      { id: "b", x: 4, z: 0 },
    ];
    const wall: Wall = {
      id: "w1",
      startNodeId: "a",
      endNodeId: "b",
      thickness: 0.15,
      height: 2.8,
      materialId: "tinta-neva",
    };
    const existing: WallOpening[] = [
      { id: "op1", wallId: "w1", type: "door", offset: 2.0, width: 0.9, height: 2.1, sillHeight: 0 },
    ];

    const overlapping = clampOpeningToWall(
      { wallId: "w1", type: "window", offset: 2.2, width: 1.2, height: 1.2, sillHeight: 1.0 },
      wall,
      nodes,
      existing
    );
    expect(overlapping.valid).toBe(false);

    const valid = clampOpeningToWall(
      { wallId: "w1", type: "window", offset: 0.85, width: 1.0, height: 1.2, sillHeight: 1.0 },
      wall,
      nodes,
      existing
    );
    expect(valid.valid).toBe(true);
  });

  it("detecta automaticamente cômodos fechados e calcula área real em m² no Apartamento 78m²", () => {
    const project = createContemporaryApartmentProject();
    const floor = project.floors[0];
    const rooms = detectRooms(floor.walls, floor.nodes);

    // 3 cômodos fechados: Social (6x7.8=46.8m²), Suíte (4x5=20m²), Banheiro (4x2.8=11.2m²) => total 78m²
    expect(rooms.length).toBe(3);
    const metrics = calculateFloorMetrics(floor);
    expect(metrics.totalFloorAreaM2).toBeCloseTo(78, 1);
    expect(metrics.netWallAreaM2).toBeLessThan(metrics.grossWallAreaM2);
    expect(metrics.doorCount).toBe(3);
    expect(metrics.windowCount).toBe(4);
  });

  it("detecta colisão de móvel contra parede", () => {
    const nodes: WallNode[] = [
      { id: "a", x: 0, z: 0 },
      { id: "b", x: 5, z: 0 },
    ];
    const walls: Wall[] = [
      { id: "w1", startNodeId: "a", endNodeId: "b", thickness: 0.16, height: 2.8, materialId: "tinta-neva" },
    ];

    const colliding = checkFurnitureCollision(
      {
        id: "f1",
        catalogId: "sofa-3-lugares",
        name: "Sofá",
        x: 2.5,
        z: 0.1,
        y: 0,
        rotationY: 0,
        width: 2.2,
        depth: 0.9,
        height: 0.85,
      },
      walls,
      nodes,
      []
    );
    expect(colliding).toBe(true);

    const clear = checkFurnitureCollision(
      {
        id: "f1",
        catalogId: "sofa-3-lugares",
        name: "Sofá",
        x: 2.5,
        z: 1.5,
        y: 0,
        rotationY: 0,
        width: 2.2,
        depth: 0.9,
        height: 0.85,
      },
      walls,
      nodes,
      []
    );
    expect(clear).toBe(false);
  });
});
