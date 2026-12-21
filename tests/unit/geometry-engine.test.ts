import { describe, it, expect } from "vitest";
import {
  calculateFloorMetrics,
  checkFurnitureCollision,
  clampOpeningToWall,
  computeRoomSnapDelta,
  computeSmartGuidesAndDistances,
  computeSupportElevation,
  detectRooms,
  pointInPolygon,
  resizeWallNodes,
  snapPoint,
  wallLength,
} from "@/core/geometry/engine";
import { FURNITURE_CATALOG } from "@/core/catalog/furniture";
import { createContemporaryApartmentProject } from "@/core/project/templates";
import { useProjectStore } from "@/store/useProjectStore";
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

  it("detecta automaticamente cômodos fechados com nodeIds e calcula área real em m² no Apartamento 78m²", () => {
    const project = createContemporaryApartmentProject();
    const floor = project.floors[0];
    const rooms = detectRooms(floor.walls, floor.nodes);

    // 3 cômodos fechados: Social (6x7.8=46.8m²), Suíte (4x5=20m²), Banheiro (4x2.8=11.2m²) => total 78m²
    expect(rooms.length).toBe(3);
    expect(rooms.every((r) => r.nodeIds.length >= 4)).toBe(true);
    const metrics = calculateFloorMetrics(floor);
    expect(metrics.totalFloorAreaM2).toBeCloseTo(78, 1);
    expect(metrics.netWallAreaM2).toBeLessThan(metrics.grossWallAreaM2);
    expect(metrics.doorCount).toBe(3);
    expect(metrics.windowCount).toBe(4);
  });

  it("valida pointInPolygon para seleção e arraste de cômodos", () => {
    const square = [
      { x: 0, z: 0 },
      { x: 4, z: 0 },
      { x: 4, z: 3 },
      { x: 0, z: 3 },
    ];
    expect(pointInPolygon({ x: 2, z: 1.5 }, square)).toBe(true);
    expect(pointInPolygon({ x: -0.5, z: 1.5 }, square)).toBe(false);
    expect(pointInPolygon({ x: 4.5, z: 2 }, square)).toBe(false);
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

  it("cria novos projetos, adiciona blocos de cômodos e move cômodo inteiro com móveis internos", () => {
    expect(FURNITURE_CATALOG.length).toBeGreaterThanOrEqual(26);

    const store = useProjectStore.getState();
    store.createNewProject({
      name: "Casa Teste 12x9",
      mode: "custom_house",
      widthM: 12,
      depthM: 9,
    });

    let state = useProjectStore.getState();
    expect(state.project.name).toBe("Casa Teste 12x9");
    expect(state.savedProjects.some((p) => p.name === "Casa Teste 12x9")).toBe(true);

    const firstFloor = state.project.floors[0];
    const initialMetrics = calculateFloorMetrics(firstFloor);
    expect(initialMetrics.totalFloorAreaM2).toBeCloseTo(108, 1);

    // Adiciona um bloco de cômodo pronto (Quarto 4x3 = 12 m²)
    state.addRoomBlock({
      label: "Quarto Hóspedes",
      widthM: 4,
      depthM: 3,
      floorMaterialId: "madeira-carvalho",
    });

    state = useProjectStore.getState();
    expect(state.selected?.kind).toBe("room");
    const roomId = state.selected?.id ?? "";
    const floorAfterAdd = state.project.floors[0];
    expect(floorAfterAdd.roomOverrides?.[roomId]?.label).toBe("Quarto Hóspedes");

    const roomsBeforeMove = detectRooms(floorAfterAdd.walls, floorAfterAdd.nodes);
    const addedRoom = roomsBeforeMove.find((r) => r.id === roomId);
    expect(addedRoom).toBeDefined();
    expect(addedRoom!.areaM2).toBeCloseTo(12, 1);

    // Insere uma cadeira dentro do cômodo e move o cômodo inteiro (+1.5m em X, +0.5m em Z)
    state.addFurnitureAt("cadeira-avulsa", addedRoom!.centroid);
    const beforeFurniture = useProjectStore.getState().project.floors[0].furniture[0];
    const startX = beforeFurniture.x;
    const startZ = beforeFurniture.z;

    useProjectStore.getState().moveRoom(roomId, 1.5, 0.5, true);

    const afterFloor = useProjectStore.getState().project.floors[0];
    const movedFurniture = afterFloor.furniture[0];
    expect(movedFurniture.x).toBeCloseTo(startX + 1.5, 2);
    expect(movedFurniture.z).toBeCloseTo(startZ + 0.5, 2);
  });

  it("executa empilhamento em superfícies, guias inteligentes, encaixe de cômodos, escada 3D, pintura 3D e câmeras salvas", () => {
    const store = useProjectStore.getState();
    store.createNewProject({
      name: "Teste Recursos 1-7",
      mode: "custom_house",
      widthM: 8,
      depthM: 6,
    });

    // 1. Empilhamento automático (planta-vaso sobre mesa-jantar -> y = 0.76 m)
    useProjectStore.getState().addFurnitureAt("mesa-jantar", { x: 0, z: 0 });
    useProjectStore.getState().addFurnitureAt("planta-vaso", { x: 0.1, z: 0 });
    const floor1 = useProjectStore.getState().project.floors[0];
    const plant = floor1.furniture.find((f) => f.catalogId === "planta-vaso");
    expect(plant).toBeDefined();
    expect(plant!.y).toBeCloseTo(0.76, 2);
    expect(
      computeSupportElevation(
        { x: 0, z: 0 },
        0.55,
        0.55,
        "planta-vaso",
        floor1.furniture
      ).y
    ).toBeCloseTo(0.76, 2);

    // 2. Smart Guides e distância até paredes + encaixe de cômodos
    const smart = computeSmartGuidesAndDistances(
      { x: 0.05, z: 1.5 },
      0.8,
      0.8,
      "dummy",
      floor1.furniture,
      floor1.walls,
      floor1.nodes
    );
    expect(smart.snappedPos.x).toBe(0);
    expect(smart.guides.some((g) => g.kind === "align")).toBe(true);
    expect(smart.guides.some((g) => g.kind === "distance")).toBe(true);

    const roomSnap = computeRoomSnapDelta(
      ["n-move"],
      [
        { id: "n-move", x: 1.0, z: 0 },
        { id: "n-other", x: 2.1, z: 0 },
      ],
      0.98,
      0,
      0.2
    );
    expect(roomSnap.snapped).toBe(true);
    expect(roomSnap.dx).toBeCloseTo(1.1, 2);

    // 3. Escada 3D, pintura 3D e câmeras salvas
    useProjectStore.getState().addStairAt({ x: -2, z: 1 }, "l_shape");
    const wallId = useProjectStore.getState().project.floors[0].walls[0].id;
    useProjectStore.getState().paintWall(wallId, "concreto-grafite");
    useProjectStore
      .getState()
      .saveCameraAngle("Vista Principal", [8, 6, 8], [0, 1, 0]);

    const finalState = useProjectStore.getState();
    expect(finalState.project.floors[0].stairs?.length).toBe(1);
    expect(finalState.project.floors[0].walls[0].materialId).toBe(
      "concreto-grafite"
    );
    expect(finalState.project.savedCameras?.length).toBe(1);
  });
});
