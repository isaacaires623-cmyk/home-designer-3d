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
  { id: "externo", label: "Externo & Garagem" },
  { id: "iluminacao", label: "Luz & Decoração" },
];

export const FURNITURE_CATALOG: CatalogItem3D[] = [
  // SALA
  {
    id: "sofa-3-lugares",
    name: "Sofá Retrátil 3 Lugares",
    category: "sala",
    width: 2.3,
    depth: 0.95,
    height: 0.85,
    defaultColor: "#B7BEC8",
    accentColor: "#292F38",
    description: "Estofado contemporâneo com almofadas soltas e pés metálicos.",
  },
  {
    id: "poltrona-decorativa",
    name: "Poltrona Lounge Madeira",
    category: "sala",
    width: 0.84,
    depth: 0.82,
    height: 0.82,
    defaultColor: "#C8B8A2",
    accentColor: "#7E5B3D",
    description: "Poltrona estrutural em carvalho com assento acolchoado.",
  },
  {
    id: "cadeira-avulsa",
    name: "Cadeira Design Estofada",
    category: "sala",
    width: 0.52,
    depth: 0.54,
    height: 0.84,
    defaultColor: "#3A404B",
    accentColor: "#9E7854",
    description: "Cadeira individual versátil para jantar, sala ou escritório.",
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
    description: "Painel baixo em laca grafite com televisor 4K e soundbar.",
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
    description: "Tampo baixo em pedra natural com bandeja decorativa.",
  },
  {
    id: "tapete-sala",
    name: "Tapete Contemporâneo",
    category: "sala",
    width: 2.6,
    depth: 1.8,
    height: 0.02,
    defaultColor: "#C7C3BB",
    accentColor: "#8A847A",
    description: "Tapete de trama natural emoldurado para área social.",
  },
  {
    id: "estante-livros",
    name: "Estante Arquitetônica",
    category: "sala",
    width: 1.6,
    depth: 0.38,
    height: 2.1,
    defaultColor: "#20242B",
    accentColor: "#9E7854",
    description: "Estrutura metálica grafite com prateleiras de carvalho e livros.",
  },

  // COZINHA & JANTAR
  {
    id: "ilha-cozinha",
    name: "Ilha Gourmet com Cooktop",
    category: "cozinha",
    width: 2.4,
    depth: 0.95,
    height: 0.92,
    defaultColor: "#2D333D",
    accentColor: "#DDE1E6",
    description: "Ilha monolítica em quartzito prata com cooktop e torneira gourmet.",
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
    id: "pia-cozinha",
    name: "Pia de Cozinha c/ Gabinete",
    category: "cozinha",
    width: 1.8,
    depth: 0.62,
    height: 0.92,
    defaultColor: "#343B47",
    accentColor: "#D6DCE3",
    description: "Bancada com cuba inox embutida e misturador monocomando alto.",
  },
  {
    id: "fogao-forno",
    name: "Fogão Inox 5 Bocas",
    category: "cozinha",
    width: 0.78,
    depth: 0.65,
    height: 0.92,
    defaultColor: "#C5CBD3",
    accentColor: "#181C22",
    description: "Fogão de piso em aço escovado com forno visor de vidro.",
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
    description: "Refrigerador de duas portas em aço escovado com dispenser.",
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
    description: "Mesa em carvalho natural acompanhada de cadeiras estofadas.",
  },

  // QUARTO
  {
    id: "cama-casal",
    name: "Cama Queen com Cabeceira",
    category: "quarto",
    width: 1.7,
    depth: 2.15,
    height: 1.15,
    defaultColor: "#DDE1E6",
    accentColor: "#3A404B",
    description: "Cama casal com cabeceira estofada, edredom, manta e almofadas.",
  },
  {
    id: "criado-mudo",
    name: "Criado-Mudo c/ Abajur",
    category: "quarto",
    width: 0.52,
    depth: 0.44,
    height: 0.88,
    defaultColor: "#8C6848",
    accentColor: "#FFD7A8",
    description: "Mesa de cabeceira com gaveta e luminária quente 2700K.",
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

  // BANHEIRO
  {
    id: "bancada-banheiro",
    name: "Bancada com Cuba e Espelho",
    category: "banheiro",
    width: 1.2,
    depth: 0.55,
    height: 0.88,
    defaultColor: "#DDE1E6",
    accentColor: "#292F38",
    description: "Gabinete suspenso com cuba, torneira cromada e espelho.",
  },
  {
    id: "box-chuveiro",
    name: "Box de Vidro c/ Chuveiro",
    category: "banheiro",
    width: 1.1,
    depth: 0.95,
    height: 2.15,
    defaultColor: "#B7DCEB",
    accentColor: "#20242B",
    description: "Box em vidro temperado com perfis grafite e ducha de teto.",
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
    description: "Louça sanitária contemporânea em cerâmica vitrificada.",
  },

  // ESCRITÓRIO
  {
    id: "mesa-escritorio",
    name: "Estação de Trabalho + Cadeira",
    category: "escritorio",
    width: 1.5,
    depth: 0.75,
    height: 0.76,
    defaultColor: "#2E343E",
    accentColor: "#FF7518",
    description: "Escrivaninha arquitetônica com monitor ultrawide e cadeira.",
  },

  // ÁREA EXTERNA & GARAGEM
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
    id: "mesa-externa",
    name: "Mesa Jardim c/ Ombrelone",
    category: "externo",
    width: 2.2,
    depth: 2.2,
    height: 2.4,
    defaultColor: "#D8D2C6",
    accentColor: "#5C4735",
    description: "Conjunto externo com guarda-sol arquitetônico e 4 lugares.",
  },
  {
    id: "carro-garagem",
    name: "Veículo SUV (Escala Garagem)",
    category: "externo",
    width: 1.9,
    depth: 4.4,
    height: 1.62,
    defaultColor: "#464E5B",
    accentColor: "#14171D",
    description: "Veículo em escala real para validar folgas de garagem.",
  },

  // ILUMINAÇÃO & DECORAÇÃO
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
