import type { ProjectDocument } from "../geometry/types";

export interface ProjectTemplate {
  id: string;
  name: string;
  subtitle: string;
  areaHint: string;
  build: () => ProjectDocument;
}

export function createContemporaryApartmentProject(): ProjectDocument {
  return {
    id: "proj-apartamento-contemporaneo",
    name: "Apartamento Contemporâneo — 78 m²",
    schemaVersion: 1,
    updatedAt: "2026-12-20T18:00:00.000Z",
    lotWidth: 14,
    lotDepth: 12,
    activeFloorId: "floor-terreo",
    sunHour: 16.5,
    interiorLightsOn: true,
    showCeiling: false,
    floors: [
      {
        id: "floor-terreo",
        name: "Pavimento Principal",
        levelIndex: 0,
        elevation: 0,
        ceilingHeight: 2.9,
        floorMaterialId: "porcelanato-prata",
        nodes: [
          { id: "n1", x: -5.0, z: -3.9 },
          { id: "n2", x: 5.0, z: -3.9 },
          { id: "n3", x: 5.0, z: 3.9 },
          { id: "n4", x: -5.0, z: 3.9 },
          // Divisória interna vertical separando área social e íntima
          { id: "n5", x: 1.0, z: -3.9 },
          { id: "n6", x: 1.0, z: 3.9 },
          // Divisória horizontal separando suíte e banheiro
          { id: "n7", x: 1.0, z: 1.1 },
          { id: "n8", x: 5.0, z: 1.1 },
        ],
        walls: [
          // Perímetro externo dividido nos nós topológicos para detecção exata de cômodos
          { id: "w1", startNodeId: "n1", endNodeId: "n5", thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
          { id: "w2", startNodeId: "n5", endNodeId: "n2", thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
          { id: "w3", startNodeId: "n2", endNodeId: "n8", thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
          { id: "w4", startNodeId: "n8", endNodeId: "n3", thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
          { id: "w5", startNodeId: "n3", endNodeId: "n6", thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
          { id: "w6", startNodeId: "n6", endNodeId: "n4", thickness: 0.18, height: 2.9, materialId: "concreto-grafite" },
          { id: "w7", startNodeId: "n4", endNodeId: "n1", thickness: 0.18, height: 2.9, materialId: "tinta-neva" },
          // Paredes internas
          { id: "w8", startNodeId: "n5", endNodeId: "n7", thickness: 0.14, height: 2.9, materialId: "tinta-areia" },
          { id: "w9", startNodeId: "n7", endNodeId: "n6", thickness: 0.14, height: 2.9, materialId: "tinta-areia" },
          { id: "w10", startNodeId: "n7", endNodeId: "n8", thickness: 0.14, height: 2.9, materialId: "tinta-neva" },
        ],
        openings: [
          // Porta de entrada social
          { id: "op1", wallId: "w6", type: "door", offset: 3.0, width: 1.0, height: 2.15, sillHeight: 0, swing: "right" },
          // Grandes janelas panorâmicas na fachada norte
          { id: "op2", wallId: "w1", type: "window", offset: 3.0, width: 2.8, height: 1.6, sillHeight: 0.85 },
          { id: "op3", wallId: "w2", type: "window", offset: 2.0, width: 1.8, height: 1.5, sillHeight: 0.9 },
          // Janela lateral da sala
          { id: "op4", wallId: "w7", type: "window", offset: 3.8, width: 2.2, height: 1.6, sillHeight: 0.85 },
          // Portas internas (Suíte e Banheiro)
          { id: "op5", wallId: "w8", type: "door", offset: 3.6, width: 0.85, height: 2.1, sillHeight: 0, swing: "left" },
          { id: "op6", wallId: "w9", type: "door", offset: 1.35, width: 0.8, height: 2.1, sillHeight: 0, swing: "right" },
          // Janela do banheiro
          { id: "op7", wallId: "w4", type: "window", offset: 1.4, width: 0.9, height: 0.65, sillHeight: 1.65 },
        ],
        furniture: [
          { id: "f1", catalogId: "sofa-3-lugares", name: "Sofá Retrátil 3 Lugares", x: -2.4, z: 1.2, y: 0, rotationY: Math.PI, width: 2.3, depth: 0.95, height: 0.85 },
          { id: "f2", catalogId: "mesa-centro", name: "Mesa de Centro Travertino", x: -2.4, z: -0.1, y: 0, rotationY: 0, width: 1.2, depth: 0.7, height: 0.38 },
          { id: "f3", catalogId: "rack-tv", name: "Rack & Smart TV 65\"", x: -2.4, z: -3.45, y: 0, rotationY: 0, width: 2.1, depth: 0.45, height: 1.35 },
          { id: "f4", catalogId: "ilha-cozinha", name: "Ilha Gourmet com Cooktop", x: -0.6, z: -2.1, y: 0, rotationY: Math.PI / 2, width: 2.4, depth: 0.95, height: 0.92 },
          { id: "f5", catalogId: "geladeira-inox", name: "Geladeira Side-by-Side", x: 0.4, z: -3.3, y: 0, rotationY: 0, width: 0.92, depth: 0.74, height: 1.85 },
          { id: "f6", catalogId: "mesa-jantar", name: "Mesa de Jantar 6 Lugares", x: -0.8, z: 1.4, y: 0, rotationY: Math.PI / 2, width: 1.9, depth: 1.0, height: 0.76 },
          { id: "f7", catalogId: "cama-casal", name: "Cama Queen com Cabeceira", x: 3.3, z: -1.8, y: 0, rotationY: -Math.PI / 2, width: 1.7, depth: 2.15, height: 1.15 },
          { id: "f8", catalogId: "guarda-roupa", name: "Guarda-Roupa Planejado", x: 3.0, z: 0.55, y: 0, rotationY: Math.PI, width: 2.2, depth: 0.62, height: 2.4 },
          { id: "f9", catalogId: "bancada-banheiro", name: "Bancada com Cuba Esculpida", x: 3.1, z: 1.6, y: 0, rotationY: 0, width: 1.2, depth: 0.55, height: 0.88 },
          { id: "f10", catalogId: "vaso-sanitario", name: "Vaso Sanitário Caixa Acoplada", x: 4.35, z: 2.8, y: 0, rotationY: -Math.PI / 2, width: 0.42, depth: 0.68, height: 0.78 },
          { id: "f11", catalogId: "luminaria-piso", name: "Luminária de Piso Arquitetônica", x: -4.2, z: 1.5, y: 0, rotationY: 0, width: 0.45, depth: 0.45, height: 1.72 },
          { id: "f12", catalogId: "planta-vaso", name: "Vaso com Ficus Lyrata", x: -4.3, z: -3.2, y: 0, rotationY: 0, width: 0.55, depth: 0.55, height: 1.35 },
        ],
      },
    ],
  };
}

export function createVillaWithPoolProject(): ProjectDocument {
  return {
    id: "proj-casa-moderna-piscina",
    name: "Casa Moderna com Piscina — 96 m²",
    schemaVersion: 1,
    updatedAt: "2026-12-20T18:00:00.000Z",
    lotWidth: 16,
    lotDepth: 16,
    activeFloorId: "floor-terreo",
    sunHour: 17.5,
    interiorLightsOn: true,
    showCeiling: false,
    floors: [
      {
        id: "floor-terreo",
        name: "Térreo + Área Externa",
        levelIndex: 0,
        elevation: 0,
        ceilingHeight: 3.1,
        floorMaterialId: "marmore-travertino",
        nodes: [
          { id: "v1", x: -6.0, z: -4.0 },
          { id: "v2", x: 6.0, z: -4.0 },
          { id: "v3", x: 6.0, z: 4.0 },
          { id: "v4", x: -6.0, z: 4.0 },
          { id: "v5", x: 0.5, z: -4.0 },
          { id: "v6", x: 0.5, z: 4.0 },
        ],
        walls: [
          { id: "vw1", startNodeId: "v1", endNodeId: "v5", thickness: 0.2, height: 3.1, materialId: "concreto-grafite" },
          { id: "vw2", startNodeId: "v5", endNodeId: "v2", thickness: 0.2, height: 3.1, materialId: "tinta-neva" },
          { id: "vw3", startNodeId: "v2", endNodeId: "v3", thickness: 0.2, height: 3.1, materialId: "tinta-neva" },
          { id: "vw4", startNodeId: "v3", endNodeId: "v6", thickness: 0.2, height: 3.1, materialId: "tinta-neva" },
          { id: "vw5", startNodeId: "v6", endNodeId: "v4", thickness: 0.2, height: 3.1, materialId: "tinta-neva" },
          { id: "vw6", startNodeId: "v4", endNodeId: "v1", thickness: 0.2, height: 3.1, materialId: "concreto-grafite" },
          { id: "vw7", startNodeId: "v5", endNodeId: "v6", thickness: 0.15, height: 3.1, materialId: "madeira-carvalho" },
        ],
        openings: [
          { id: "vop1", wallId: "vw5", type: "door", offset: 3.2, width: 2.6, height: 2.4, sillHeight: 0, swing: "right" },
          { id: "vop2", wallId: "vw1", type: "window", offset: 3.2, width: 3.2, height: 1.8, sillHeight: 0.7 },
          { id: "vop3", wallId: "vw7", type: "door", offset: 4.0, width: 0.9, height: 2.2, sillHeight: 0, swing: "left" },
          { id: "vop4", wallId: "vw3", type: "window", offset: 4.0, width: 2.2, height: 1.6, sillHeight: 0.85 },
        ],
        furniture: [
          { id: "vf1", catalogId: "sofa-3-lugares", name: "Sofá Retrátil 3 Lugares", x: -3.2, z: 0.6, y: 0, rotationY: 0, width: 2.3, depth: 0.95, height: 0.85 },
          { id: "vf2", catalogId: "rack-tv", name: "Rack & Smart TV 65\"", x: -3.2, z: -3.45, y: 0, rotationY: 0, width: 2.1, depth: 0.45, height: 1.35 },
          { id: "vf3", catalogId: "ilha-cozinha", name: "Ilha Gourmet com Cooktop", x: -1.4, z: -1.4, y: 0, rotationY: Math.PI / 2, width: 2.4, depth: 0.95, height: 0.92 },
          { id: "vf4", catalogId: "cama-casal", name: "Cama Queen com Cabeceira", x: 3.5, z: -1.2, y: 0, rotationY: -Math.PI / 2, width: 1.7, depth: 2.15, height: 1.15 },
          { id: "vf5", catalogId: "mesa-escritorio", name: "Estação de Trabalho + Cadeira", x: 3.3, z: 2.3, y: 0, rotationY: Math.PI, width: 1.5, depth: 0.75, height: 0.76 },
          { id: "vf6", catalogId: "piscina-deck", name: "Piscina Retangular com Deck", x: -2.4, z: 6.3, y: 0, rotationY: 0, width: 4.5, depth: 2.6, height: 0.14 },
          { id: "vf7", catalogId: "planta-vaso", name: "Vaso com Ficus Lyrata", x: 0.8, z: 5.5, y: 0, rotationY: 0, width: 0.55, depth: 0.55, height: 1.35 },
        ],
      },
    ],
  };
}

export function createBlankProject(): ProjectDocument {
  return {
    id: `proj-novo-${Date.now()}`,
    name: "Novo Projeto em Branco",
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    lotWidth: 16,
    lotDepth: 16,
    activeFloorId: "floor-1",
    sunHour: 15,
    interiorLightsOn: true,
    showCeiling: false,
    floors: [
      {
        id: "floor-1",
        name: "Térreo",
        levelIndex: 0,
        elevation: 0,
        ceilingHeight: 2.8,
        floorMaterialId: "porcelanato-prata",
        nodes: [],
        walls: [],
        openings: [],
        furniture: [],
      },
    ],
  };
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "apartamento",
    name: "Apartamento Contemporâneo",
    subtitle: "Living integrado, cozinha com ilha, suíte e banheiro prontos para editar.",
    areaHint: "78 m²",
    build: createContemporaryApartmentProject,
  },
  {
    id: "casa-piscina",
    name: "Casa Moderna com Piscina",
    subtitle: "Planta ampla em concreto grafite, escritório e área externa com piscina.",
    areaHint: "96 m²",
    build: createVillaWithPoolProject,
  },
  {
    id: "em-branco",
    name: "Projeto em Branco",
    subtitle: "Terreno livre em metros reais para começar suas paredes do zero.",
    areaHint: "Terreno 16×16 m",
    build: createBlankProject,
  },
];
