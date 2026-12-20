import type { Floor } from "@/core/geometry/types";
import { calculateFloorMetrics, detectRooms } from "@/core/geometry/engine";
import { getMaterialById } from "@/core/materials/catalog";

export type BudgetLineOrigin = "calculado" | "estimado" | "manual";

export interface BudgetLineItem {
  id: string;
  category:
    | "pisos"
    | "paredes_tinta"
    | "esquadrias"
    | "estrutura"
    | "mobiliario"
    | "mao_de_obra"
    | "manual";
  description: string;
  roomName: string;
  quantity: number;
  unit: string;
  unitPriceBRL: number;
  totalBRL: number;
  origin: BudgetLineOrigin;
  supplierName?: string;
}

export interface SupplierRecord {
  id: string;
  name: string;
  specialty: string;
  contact: string;
}

export interface BudgetPriceTable {
  floorPerM2: number;
  paintPerLiter: number;
  wallPlasterPerM2: number;
  doorUnit: number;
  windowPerM2: number;
  pillarConcretePerM3: number;
  furnitureDefaultUnit: number;
  laborPerM2: number;
  wasteFactorPercent: number;
}

export interface BudgetSummary {
  lines: BudgetLineItem[];
  byRoom: { roomName: string; areaM2: number; estimatedBRL: number }[];
  totalCalculatedBRL: number;
  totalEstimatedBRL: number;
  totalManualBRL: number;
  grandTotalBRL: number;
}

export const DEFAULT_PRICE_TABLE: BudgetPriceTable = {
  floorPerM2: 125,
  paintPerLiter: 48,
  wallPlasterPerM2: 42,
  doorUnit: 980,
  windowPerM2: 760,
  pillarConcretePerM3: 680,
  furnitureDefaultUnit: 1850,
  laborPerM2: 145,
  wasteFactorPercent: 10,
};

export const DEFAULT_SUPPLIERS: SupplierRecord[] = [
  {
    id: "sup-1",
    name: "Referência Nacional SINAPI / Mercado",
    specialty: "Revestimentos, Tintas e Esquadrias",
    contact: "Tabela base editável pelo usuário",
  },
];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Calcula quantitativos e estimativas financeiras diretamente do núcleo geométrico.
 * Diferencia explicitamente itens calculados (geometria exata), estimados (com perda/rendimento)
 * e manuais (inseridos pelo usuário).
 */
export function calculateFloorBudget(
  floor: Floor,
  prices: BudgetPriceTable = DEFAULT_PRICE_TABLE,
  manualItems: BudgetLineItem[] = [],
  unitOverrides: Record<string, number> = {}
): BudgetSummary {
  const metrics = calculateFloorMetrics(floor);
  const rooms = detectRooms(floor.walls, floor.nodes);
  const floorMat = getMaterialById(floor.floorMaterialId);
  const wasteMult = 1 + Math.max(0, prices.wasteFactorPercent) / 100;

  const lines: BudgetLineItem[] = [];

  const priceOf = (id: string, fallback: number) =>
    typeof unitOverrides[id] === "number" && unitOverrides[id] >= 0
      ? unitOverrides[id]
      : fallback;

  // 1. Pisos por ambiente detectado (com margem de perda marcada como estimada)
  const byRoom: { roomName: string; areaM2: number; estimatedBRL: number }[] = [];
  rooms.forEach((room, idx) => {
    const id = `floor-room-${idx + 1}`;
    const qty = round2(room.areaM2 * wasteMult);
    const unitPrice = priceOf(id, prices.floorPerM2);
    const total = round2(qty * unitPrice);
    lines.push({
      id,
      category: "pisos",
      description: `Revestimento de piso (${floorMat.name}) + ${prices.wasteFactorPercent}% perda`,
      roomName: room.label,
      quantity: qty,
      unit: "m²",
      unitPriceBRL: unitPrice,
      totalBRL: total,
      origin: prices.wasteFactorPercent > 0 ? "estimado" : "calculado",
    });
    byRoom.push({
      roomName: room.label,
      areaM2: room.areaM2,
      estimatedBRL: total,
    });
  });

  // 2. Paredes (área líquida descontando portas e janelas — 2 faces)
  const netFacesAreaM2 = round2(metrics.netWallAreaM2 * 2);
  if (netFacesAreaM2 > 0) {
    const plasterPrice = priceOf("wall-plaster", prices.wallPlasterPerM2);
    lines.push({
      id: "wall-plaster",
      category: "paredes_tinta",
      description: "Massa / acabamento de paredes (2 faces, descontando vãos)",
      roomName: "Geral do Pavimento",
      quantity: netFacesAreaM2,
      unit: "m²",
      unitPriceBRL: plasterPrice,
      totalBRL: round2(netFacesAreaM2 * plasterPrice),
      origin: "calculado",
    });

    // Estimativa de tinta: 2 demãos / rendimento 10 m² por litro
    const paintLiters = round2((netFacesAreaM2 * 2) / 10);
    const paintPrice = priceOf("wall-paint", prices.paintPerLiter);
    lines.push({
      id: "wall-paint",
      category: "paredes_tinta",
      description: "Tinta acrílica premium (estimativa 2 demãos · 10 m²/L)",
      roomName: "Geral do Pavimento",
      quantity: paintLiters,
      unit: "L",
      unitPriceBRL: paintPrice,
      totalBRL: round2(paintLiters * paintPrice),
      origin: "estimado",
    });
  }

  // 3. Portas e Janelas (contagem e área reais)
  if (metrics.doorCount > 0) {
    const unitPrice = priceOf("openings-doors", prices.doorUnit);
    lines.push({
      id: "openings-doors",
      category: "esquadrias",
      description: "Kit porta completa (folha, batente e ferragens)",
      roomName: "Geral do Pavimento",
      quantity: metrics.doorCount,
      unit: "un",
      unitPriceBRL: unitPrice,
      totalBRL: round2(metrics.doorCount * unitPrice),
      origin: "calculado",
    });
  }

  const windowAreaM2 = round2(
    floor.openings
      .filter((o) => o.type === "window")
      .reduce((acc, o) => acc + o.width * o.height, 0)
  );
  if (windowAreaM2 > 0) {
    const unitPrice = priceOf("openings-windows", prices.windowPerM2);
    lines.push({
      id: "openings-windows",
      category: "esquadrias",
      description: `Esquadrias de alumínio + vidro (${metrics.windowCount} janela(s))`,
      roomName: "Geral do Pavimento",
      quantity: windowAreaM2,
      unit: "m²",
      unitPriceBRL: unitPrice,
      totalBRL: round2(windowAreaM2 * unitPrice),
      origin: "calculado",
    });
  }

  // 4. Pilares estruturais (volume em m³)
  const pillars = floor.pillars ?? [];
  if (pillars.length > 0) {
    const concreteM3 = round2(
      pillars.reduce((acc, p) => {
        const area =
          p.shape === "round"
            ? Math.PI * (p.width / 2) ** 2
            : p.width * p.depth;
        return acc + area * p.height;
      }, 0)
    );
    const unitPrice = priceOf("structure-pillars", prices.pillarConcretePerM3);
    lines.push({
      id: "structure-pillars",
      category: "estrutura",
      description: `Pilares estruturais (${pillars.length} un · volume concreto)`,
      roomName: "Estrutura",
      quantity: concreteM3,
      unit: "m³",
      unitPriceBRL: unitPrice,
      totalBRL: round2(concreteM3 * unitPrice),
      origin: "calculado",
    });
  }

  // 5. Mobiliário e Equipamentos 3D
  if (floor.furniture.length > 0) {
    const unitPrice = priceOf("furniture-batch", prices.furnitureDefaultUnit);
    lines.push({
      id: "furniture-batch",
      category: "mobiliario",
      description: `Mobiliário e objetos 3D especificados (${floor.furniture.length} itens)`,
      roomName: "Interiores",
      quantity: floor.furniture.length,
      unit: "un",
      unitPriceBRL: unitPrice,
      totalBRL: round2(floor.furniture.length * unitPrice),
      origin: "estimado",
    });
  }

  // 6. Mão de obra estimada por m² de área construída
  if (metrics.totalFloorAreaM2 > 0) {
    const laborPrice = priceOf("labor-base", prices.laborPerM2);
    lines.push({
      id: "labor-base",
      category: "mao_de_obra",
      description: "Mão de obra de acabamento e instalação (referência por m²)",
      roomName: "Geral do Pavimento",
      quantity: metrics.totalFloorAreaM2,
      unit: "m²",
      unitPriceBRL: laborPrice,
      totalBRL: round2(metrics.totalFloorAreaM2 * laborPrice),
      origin: "estimado",
    });
  }

  // 7. Itens manuais cadastrados pelo usuário
  for (const item of manualItems) {
    lines.push({
      ...item,
      totalBRL: round2(item.quantity * item.unitPriceBRL),
      origin: "manual",
    });
  }

  let totalCalculatedBRL = 0;
  let totalEstimatedBRL = 0;
  let totalManualBRL = 0;

  for (const line of lines) {
    if (line.origin === "calculado") totalCalculatedBRL += line.totalBRL;
    else if (line.origin === "estimado") totalEstimatedBRL += line.totalBRL;
    else totalManualBRL += line.totalBRL;
  }

  return {
    lines,
    byRoom,
    totalCalculatedBRL: round2(totalCalculatedBRL),
    totalEstimatedBRL: round2(totalEstimatedBRL),
    totalManualBRL: round2(totalManualBRL),
    grandTotalBRL: round2(totalCalculatedBRL + totalEstimatedBRL + totalManualBRL),
  };
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
