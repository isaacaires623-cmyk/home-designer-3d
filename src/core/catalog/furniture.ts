export type FurnitureCategory =
  | "sala"
  | "quarto"
  | "cozinha"
  | "banheiro"
  | "escritorio"
  | "externo"
  | "iluminacao";

export interface CatalogItem3D {
  id: string;
  name: string;
  category: FurnitureCategory;
  width: number;
  depth: number;
  height: number;
  defaultColor: string;
  accentColor: string;
  description: string;
}

export const FURNITURE_CATEGORIES: { id: FurnitureCategory; label: string }[] = [
  { id: "sala", label: "Sala" },
  { id: "cozinha", label: "Cozinha & Jantar" },
  { id: "quarto", label: "Quarto" },
  { id: "banheiro", label: "Banheiro" },
  { id: "escritorio", label: "Escritório" },
  { id: "externo", label: "Área Externa" },
  { id: "iluminacao", label: "Iluminação & Decoração" },
];

export const FURNITURE_CATALOG: CatalogItem3D[] = [
  {
    id: "sofa-3-lugares",
    name: "Sofá Retrátil 3 Lugares",
    category: "sala",
    width: 2.3,
    depth: 0.95,
    height: 0.85,
    defaultColor: "#B7BEC8",
    accentColor: "#292F38",
    description: "Estofado contemporâneo com encosto estruturado e pés escuros.",
  },
  {
    id: "rack-tv",
    name: "Rack & Smart TV 65\"",
    category: "sala",
    width: 2.1,
    depth: 0.45,
    height: 1.35,
    defaultColor: "#3A404B",
    accentColor: "#14171C",
    description: "Painel baixo em laca grafite com televisor widescreen.",
  },
  {
    id: "mesa-centro",
    name: "Mesa de Centro Travertino",
    category: "sala",
    width: 1.2,
    depth: 0.7,
    height: 0.38,
    defaultColor: "#D8D2C6",
    accentColor: "#20242B",
    description: "Tampo baixo em pedra natural sobre base arquitetônica.",
  },
  {
    id: "ilha-cozinha",
    name: "Ilha Gourmet com Cooktop",
    category: "cozinha",
    width: 2.4,
    depth: 0.95,
    height: 0.92,
    defaultColor: "#2D333D",
    accentColor: "#DDE1E6",
    description: "Ilha monolítica em quartzito prata e marcenaria grafite.",
  },
  {
    id: "geladeira-inox",
    name: "Geladeira Side-by-Side",
    category: "cozinha",
    width: 0.92,
    depth: 0.74,
    height: 1.85,
    defaultColor: "#C5CBD3",
    accentColor: "#20242B",
    description: "Refrigerador de duas portas em aço escovado.",
  },
  {
    id: "mesa-jantar",
    name: "Mesa de Jantar 6 Lugares",
    category: "cozinha",
    width: 1.9,
    depth: 1.0,
    height: 0.76,
    defaultColor: "#9E7854",
    accentColor: "#343B47",
    description: "Mesa em carvalho natural acompanhada de cadeiras estruturadas.",
  },
  {
    id: "cama-casal",
    name: "Cama Queen com Cabeceira",
    category: "quarto",
    width: 1.7,
    depth: 2.15,
    height: 1.15,
    defaultColor: "#DDE1E6",
    accentColor: "#3A404B",
    description: "Cama casal com cabeceira estofada, colchão e travesseiros.",
  },
  {
    id: "guarda-roupa",
    name: "Guarda-Roupa Planejado",
    category: "quarto",
    width: 2.2,
    depth: 0.62,
    height: 2.4,
    defaultColor: "#3B424E",
    accentColor: "#9E7854",
    description: "Armário piso-teto em marcenaria grafite com puxadores metálicos.",
  },
  {
    id: "bancada-banheiro",
    name: "Bancada com Cuba Esculpida",
    category: "banheiro",
    width: 1.2,
    depth: 0.55,
    height: 0.88,
    defaultColor: "#DDE1E6",
    accentColor: "#292F38",
    description: "Gabinete suspenso com tampo claro e espelho superior.",
  },
  {
    id: "vaso-sanitario",
    name: "Vaso Sanitário Caixa Acoplada",
    category: "banheiro",
    width: 0.42,
    depth: 0.68,
    height: 0.78,
    defaultColor: "#EDF0F4",
    accentColor: "#B8C0CC",
    description: "Louça sanitária contemporânea em cerâmica branca.",
  },
  {
    id: "mesa-escritorio",
    name: "Estação de Trabalho + Cadeira",
    category: "escritorio",
    width: 1.5,
    depth: 0.75,
    height: 0.76,
    defaultColor: "#2E343E",
    accentColor: "#FF7518",
    description: "Escrivaninha arquitetônica com monitor e cadeira ergonômica.",
  },
  {
    id: "piscina-deck",
    name: "Piscina Retangular com Deck",
    category: "externo",
    width: 4.5,
    depth: 2.6,
    height: 0.14,
    defaultColor: "#26738E",
    accentColor: "#C5BEB2",
    description: "Espelho d'água azul-petróleo emoldurado por borda de pedra.",
  },
  {
    id: "luminaria-piso",
    name: "Luminária de Piso Arquitetônica",
    category: "iluminacao",
    width: 0.45,
    depth: 0.45,
    height: 1.72,
    defaultColor: "#20242B",
    accentColor: "#FF9F4A",
    description: "Luminária metálica grafite com emissão de luz quente 2700K.",
  },
  {
    id: "armario-planejado",
    name: "Móvel Planejado Sob Medida",
    category: "cozinha",
    width: 2.2,
    depth: 0.6,
    height: 0.9,
    defaultColor: "#2D333D",
    accentColor: "#DDE1E6",
    description: "Marcenaria modular parametrizável (portas, tampo e medidas livres).",
  },
  {
    id: "churrasqueira-gourmet",
    name: "Bancada Gourmet c/ Churrasqueira",
    category: "externo",
    width: 2.4,
    depth: 0.78,
    height: 2.2,
    defaultColor: "#343B47",
    accentColor: "#DDE1E6",
    description: "Módulo externo completo com coifa, grelha e bancada lateral.",
  },
  {
    id: "planta-vaso",
    name: "Vaso com Ficus Lyrata",
    category: "iluminacao",
    width: 0.55,
    depth: 0.55,
    height: 1.35,
    defaultColor: "#3D6B48",
    accentColor: "#505763",
    description: "Paisagismo interno em vaso cimentício grafite.",
  },
];

export function getCatalogItemById(id: string): CatalogItem3D | undefined {
  return FURNITURE_CATALOG.find((item) => item.id === id);
}
