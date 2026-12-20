import { describe, it, expect } from "vitest";
import { createContemporaryApartmentProject } from "@/core/project/templates";
import { calculateFloorBudget } from "@/core/budget/calculator";
import { generateFloorDXF, validateDXFContent } from "@/core/exports/dxfExporter";
import { buildEditableRoomFromCalibration } from "@/core/reconstruction/solver";
import { buildLocalArchitecturalPlan } from "@/core/ai-ops/schema";
import { detectRooms } from "@/core/geometry/engine";
import { POST as postAi } from "@/app/api/ai-assistant/route";
import { POST as postRecon } from "@/app/api/room-reconstruct/route";

describe("Orçamento, Exportação DXF, Reconstrução e IA Estruturada", () => {
  it("calcula orçamento real separando itens calculados, estimados e manuais", () => {
    const project = createContemporaryApartmentProject();
    const floor = project.floors[0];
    const summary = calculateFloorBudget(floor, undefined, [
      {
        id: "m1",
        category: "manual",
        description: "Luminária pendente especial",
        roomName: "Living",
        quantity: 2,
        unit: "un",
        unitPriceBRL: 600,
        totalBRL: 1200,
        origin: "manual",
      },
    ]);

    expect(summary.byRoom).toHaveLength(3);
    expect(summary.totalCalculatedBRL).toBeGreaterThan(0);
    expect(summary.totalEstimatedBRL).toBeGreaterThan(0);
    expect(summary.totalManualBRL).toBe(1200);
    expect(summary.grandTotalBRL).toBeCloseTo(
      summary.totalCalculatedBRL +
        summary.totalEstimatedBRL +
        summary.totalManualBRL,
      2
    );
  });

  it("gera arquivo AutoCAD DXF válido em metros com camadas e entidades", () => {
    const project = createContemporaryApartmentProject();
    const floor = project.floors[0];
    const dxf = generateFloorDXF(floor);
    const check = validateDXFContent(dxf);

    expect(check.valid).toBe(true);
    expect(check.entityCount).toBeGreaterThan(40);
    expect(dxf).toContain("WALLS");
    expect(dxf).toContain("OPENINGS");
    expect(dxf).toContain("FURNITURE");
    expect(dxf).toContain("ROOMS");
  });

  it("reconstrói um ambiente calibrado em geometria 100% editável com área exata", () => {
    const geo = buildEditableRoomFromCalibration({
      roomLabel: "Suíte Real",
      widthM: 4.5,
      depthM: 3.2,
      ceilingHeightM: 2.8,
      wallThicknessM: 0.15,
      measurementSource: "user_confirmed",
      wallMaterialId: "tinta-neva",
      floorMaterialId: "porcelanato-prata",
      openings: [
        {
          id: "o1",
          side: "sul",
          type: "door",
          widthM: 0.9,
          heightM: 2.1,
          sillHeightM: 0,
          distanceFromCornerM: 0.5,
          source: "user_confirmed",
        },
        {
          id: "o2",
          side: "norte",
          type: "window",
          widthM: 1.6,
          heightM: 1.2,
          sillHeightM: 1.0,
          distanceFromCornerM: 1.2,
          source: "manual_input",
        },
      ],
    });

    expect(geo.nodes).toHaveLength(4);
    expect(geo.walls).toHaveLength(4);
    expect(geo.openings).toHaveLength(2);
    expect(geo.areaM2).toBeCloseTo(14.4, 2);

    const detected = detectRooms(geo.walls, geo.nodes);
    expect(detected).toHaveLength(1);
    expect(detected[0].areaM2).toBeCloseTo(14.4, 1);
  });

  it("gera plano de operações estruturadas da IA preservando guardrails estruturais", () => {
    const plan = buildLocalArchitecturalPlan(
      "Decore minha sala em estilo moderno, crie uma cozinha planejada e ative iluminação noturna",
      {
        projectName: "Teste",
        totalAreaM2: 78,
        rooms: [{ label: "Ambiente 1", areaM2: 46.8, centroid: { x: -2, z: 0 } }],
        existingFurnitureCount: 0,
        floorMaterialId: "porcelanato-prata",
        sunHour: 14,
      }
    );

    expect(plan.structuralGuardrailActive).toBe(true);
    expect(plan.engine).toBe("local_rule_engine");
    expect(plan.operations.length).toBeGreaterThanOrEqual(4);
    expect(plan.operations.some((op) => op.type === "apply_style")).toBe(true);
    expect(plan.operations.some((op) => op.type === "place_furniture")).toBe(true);
    expect(plan.operations.some((op) => op.type === "configure_lighting")).toBe(true);
  });

  it("valida Route Handlers /api/ai-assistant e /api/room-reconstruct", async () => {
    const aiReq = new Request("http://localhost:3000/api/ai-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: "Troque o piso por madeira e adicione piscina",
        context: {
          projectName: "Casa Teste",
          totalAreaM2: 78,
          rooms: [{ label: "Sala", areaM2: 40, centroid: { x: 0, z: 0 } }],
          existingFurnitureCount: 2,
          floorMaterialId: "porcelanato-prata",
          sunHour: 15,
        },
      }),
    });
    const aiRes = await postAi(aiReq);
    expect(aiRes.status).toBe(200);
    const aiJson = await aiRes.json();
    expect(aiJson.ok).toBe(true);
    expect(aiJson.plan.operations.length).toBeGreaterThanOrEqual(2);

    const reconReq = new Request("http://localhost:3000/api/room-reconstruct", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomLabel: "Sala Calibrada",
        widthM: 5.0,
        depthM: 4.0,
        ceilingHeightM: 2.9,
        wallThicknessM: 0.15,
        measurementSource: "manual_input",
        wallMaterialId: "tinta-neva",
        floorMaterialId: "porcelanato-prata",
        photoCount: 2,
        openings: [],
      }),
    });
    const reconRes = await postRecon(reconReq);
    expect(reconRes.status).toBe(200);
    const reconJson = await reconRes.json();
    expect(reconJson.ok).toBe(true);
    expect(reconJson.geometry.areaM2).toBe(20);
  });
});
