export interface ArchitecturalMaterial {
  id: string;
  name: string;
  category: "parede" | "piso" | "ambos";
  color: string;
  roughness: number;
  metalness: number;
  description: string;
}

export interface DecorationStylePreset {
  id:
    | "moderno"
    | "minimalista"
    | "industrial"
    | "classico"
    | "contemporaneo"
    | "escandinavo";
  name: string;
  floorMaterialId: string;
  wallMaterialId: string;
  accentWallMaterialId: string;
  sunHour: number;
  interiorLightsOn: boolean;
  summary: string;
}

export const ARCHITECTURAL_MATERIALS: ArchitecturalMaterial[] = [
  {
    id: "tinta-neva",
    name: "Tinta Prata Neva",
    category: "parede",
    color: "#DDE1E6",
    roughness: 0.85,
    metalness: 0.02,
    description: "Acabamento fosco acetinado claro de alta luminosidade.",
  },
  {
    id: "concreto-grafite",
    name: "Concreto Grafite",
    category: "ambos",
    color: "#3A404B",
    roughness: 0.88,
    metalness: 0.05,
    description: "Concreto arquitetônico contemporâneo em tom grafite.",
  },
  {
    id: "tinta-areia",
    name: "Tinta Areia Mineral",
    category: "parede",
    color: "#D9D2C5",
    roughness: 0.84,
    metalness: 0.02,
    description: "Tom mineral neutro e acolhedor para áreas sociais e suítes.",
  },
  {
    id: "tinta-terracota",
    name: "Destaque Terracota",
    category: "parede",
    color: "#B85D3B",
    roughness: 0.82,
    metalness: 0.03,
    description: "Parede de destaque arquitetônico em tom quente.",
  },
  {
    id: "papel-parede-linho",
    name: "Papel de Parede Linho",
    category: "parede",
    color: "#E4DFD5",
    roughness: 0.92,
    metalness: 0.01,
    description: "Textura suave de linho natural para dormitórios e salas.",
  },
  {
    id: "porcelanato-prata",
    name: "Porcelanato Prata Polido",
    category: "piso",
    color: "#CBD1D8",
    roughness: 0.25,
    metalness: 0.08,
    description: "Porcelanato acetinado/polido de grande formato 120×120 cm.",
  },
  {
    id: "madeira-carvalho",
    name: "Madeira Carvalho Natural",
    category: "ambos",
    color: "#9E7854",
    roughness: 0.62,
    metalness: 0.04,
    description: "Piso e painéis em madeira nobre de tonalidade quente.",
  },
  {
    id: "marmore-travertino",
    name: "Mármore Travertino",
    category: "ambos",
    color: "#D8D2C6",
    roughness: 0.32,
    metalness: 0.06,
    description: "Pedra natural levigada com brilho suave e elegância clássica.",
  },
  {
    id: "granito-preto",
    name: "Granito Preto Escovado",
    category: "ambos",
    color: "#272C34",
    roughness: 0.3,
    metalness: 0.12,
    description: "Rocha natural escura de alta durabilidade para pisos e fachadas.",
  },
  {
    id: "cimento-queimado",
    name: "Cimento Queimado",
    category: "piso",
    color: "#6B727E",
    roughness: 0.55,
    metalness: 0.06,
    description: "Superfície monolítica industrial de baixa manutenção.",
  },
];

export const DECORATION_STYLES: DecorationStylePreset[] = [
  {
    id: "moderno",
    name: "Moderno",
    floorMaterialId: "porcelanato-prata",
    wallMaterialId: "tinta-neva",
    accentWallMaterialId: "concreto-grafite",
    sunHour: 15.5,
    interiorLightsOn: true,
    summary: "Porcelanato claro, paredes limpas e volumes em concreto grafite.",
  },
  {
    id: "minimalista",
    name: "Minimalista",
    floorMaterialId: "porcelanato-prata",
    wallMaterialId: "tinta-neva",
    accentWallMaterialId: "tinta-neva",
    sunHour: 11.5,
    interiorLightsOn: false,
    summary: "Paleta monocromática luminosa e máxima pureza espacial.",
  },
  {
    id: "industrial",
    name: "Industrial",
    floorMaterialId: "cimento-queimado",
    wallMaterialId: "concreto-grafite",
    accentWallMaterialId: "tinta-terracota",
    sunHour: 17.5,
    interiorLightsOn: true,
    summary: "Cimento queimado, concreto aparente e contraste terracota quente.",
  },
  {
    id: "classico",
    name: "Clássico",
    floorMaterialId: "marmore-travertino",
    wallMaterialId: "papel-parede-linho",
    accentWallMaterialId: "tinta-areia",
    sunHour: 14.5,
    interiorLightsOn: true,
    summary: "Mármore travertino levigado, linho natural e iluminação suave.",
  },
  {
    id: "contemporaneo",
    name: "Contemporâneo",
    floorMaterialId: "marmore-travertino",
    wallMaterialId: "tinta-areia",
    accentWallMaterialId: "concreto-grafite",
    sunHour: 16.5,
    interiorLightsOn: true,
    summary: "Equilíbrio entre pedra natural, tons minerais e detalhes escuros.",
  },
  {
    id: "escandinavo",
    name: "Escandinavo",
    floorMaterialId: "madeira-carvalho",
    wallMaterialId: "tinta-neva",
    accentWallMaterialId: "papel-parede-linho",
    sunHour: 10.5,
    interiorLightsOn: false,
    summary: "Madeira carvalho aconchegante com paredes claras e luz natural abundante.",
  },
];

export function getMaterialById(id: string): ArchitecturalMaterial {
  return (
    ARCHITECTURAL_MATERIALS.find((m) => m.id === id) ??
    ARCHITECTURAL_MATERIALS[0]
  );
}
