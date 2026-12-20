import { z } from "zod";

/**
 * DSL estruturada e estritamente validada para o Assistente de IA.
 * Regra de segurança geométrica: nenhuma operação da IA pode alterar
 * dimensões de paredes ou estrutura existente sem autorização explícita.
 */
export const aiOperationSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("apply_style"),
    styleId: z.enum([
      "moderno",
      "minimalista",
      "industrial",
      "classico",
      "contemporaneo",
      "escandinavo",
    ]),
    summary: z.string(),
  }),
  z.object({
    type: z.literal("set_floor_material"),
    materialId: z.string(),
    summary: z.string(),
  }),
  z.object({
    type: z.literal("set_walls_material"),
    materialId: z.string(),
    summary: z.string(),
  }),
  z.object({
    type: z.literal("configure_lighting"),
    sunHour: z.number().min(6).max(22),
    interiorLightsOn: z.boolean(),
    summary: z.string(),
  }),
  z.object({
    type: z.literal("place_furniture"),
    catalogId: z.string(),
    x: z.number().min(-20).max(20),
    z: z.number().min(-20).max(20),
    rotationY: z.number(),
    width: z.number().positive().optional(),
    depth: z.number().positive().optional(),
    height: z.number().positive().optional(),
    colorOverride: z.string().optional(),
    summary: z.string(),
  }),
  z.object({
    type: z.literal("configure_roof"),
    enabled: z.boolean(),
    style: z.enum(["platibanda", "duas_aguas", "quatro_aguas"]),
    summary: z.string(),
  }),
]);

export type AiOperation = z.infer<typeof aiOperationSchema>;

export const aiPlanResponseSchema = z.object({
  engine: z.enum(["external_llm", "local_rule_engine"]),
  providerNote: z.string(),
  explanation: z.string(),
  structuralGuardrailActive: z.literal(true),
  operations: z.array(aiOperationSchema),
});

export type AiPlanResponse = z.infer<typeof aiPlanResponseSchema>;

export interface FloorContextSummary {
  projectName: string;
  totalAreaM2: number;
  rooms: { label: string; areaM2: number; centroid: { x: number; z: number } }[];
  existingFurnitureCount: number;
  floorMaterialId: string;
  sunHour: number;
}

/**
 * Motor determinístico local de interpretação de comandos arquitetônicos em português.
 * Utilizado quando nenhuma chave de API de LLM externa está configurada — sempre
 * identificado com transparência como "local_rule_engine".
 */
export function buildLocalArchitecturalPlan(
  prompt: string,
  context: FloorContextSummary
): AiPlanResponse {
  const lower = prompt.toLowerCase();
  const operations: AiOperation[] = [];
  const mainRoom = context.rooms[0]?.centroid ?? { x: 0, z: 0 };
  const secondRoom = context.rooms[1]?.centroid ?? { x: 2.5, z: 0 };

  // 1. Estilos de decoração
  if (lower.includes("minimalist")) {
    operations.push({
      type: "apply_style",
      styleId: "minimalista",
      summary: "Aplicar paleta Minimalista (porcelanato claro, paredes Neva e iluminação limpa)",
    });
  } else if (lower.includes("industrial")) {
    operations.push({
      type: "apply_style",
      styleId: "industrial",
      summary: "Aplicar estilo Industrial (cimento queimado, concreto grafite e destaque terracota)",
    });
  } else if (lower.includes("clássic") || lower.includes("classic")) {
    operations.push({
      type: "apply_style",
      styleId: "classico",
      summary: "Aplicar estilo Clássico (mármore travertino e papel de parede linho)",
    });
  } else if (lower.includes("escandinav")) {
    operations.push({
      type: "apply_style",
      styleId: "escandinavo",
      summary: "Aplicar estilo Escandinavo (piso carvalho natural e luz solar matinal)",
    });
  } else if (lower.includes("contempor")) {
    operations.push({
      type: "apply_style",
      styleId: "contemporaneo",
      summary: "Aplicar estilo Contemporâneo (travertino, areia mineral e concreto grafite)",
    });
  } else if (lower.includes("modern")) {
    operations.push({
      type: "apply_style",
      styleId: "moderno",
      summary: "Aplicar estilo Moderno (porcelanato prata, paredes claras e concreto grafite)",
    });
  }

  // 2. Materiais de piso / parede
  if (lower.includes("porcelanato")) {
    operations.push({
      type: "set_floor_material",
      materialId: "porcelanato-prata",
      summary: "Trocar piso do pavimento para Porcelanato Prata Polido",
    });
  } else if (lower.includes("madeira") || lower.includes("carvalho")) {
    operations.push({
      type: "set_floor_material",
      materialId: "madeira-carvalho",
      summary: "Trocar piso do pavimento para Madeira Carvalho Natural",
    });
  } else if (lower.includes("mármore") || lower.includes("marmore") || lower.includes("travertino")) {
    operations.push({
      type: "set_floor_material",
      materialId: "marmore-travertino",
      summary: "Trocar piso do pavimento para Mármore Travertino",
    });
  } else if (lower.includes("cimento queimado")) {
    operations.push({
      type: "set_floor_material",
      materialId: "cimento-queimado",
      summary: "Trocar piso do pavimento para Cimento Queimado",
    });
  }

  // 3. Móveis e ambientes específicos
  if (lower.includes("sofá") || lower.includes("sofa") || lower.includes("decore minha sala")) {
    operations.push({
      type: "place_furniture",
      catalogId: "sofa-3-lugares",
      x: Number((mainRoom.x - 0.4).toFixed(2)),
      z: Number((mainRoom.z + 0.6).toFixed(2)),
      rotationY: Math.PI,
      summary: "Inserir Sofá Retrátil 3 Lugares na área social",
    });
    if (lower.includes("decore") || lower.includes("sala")) {
      operations.push({
        type: "place_furniture",
        catalogId: "mesa-centro",
        x: Number((mainRoom.x - 0.4).toFixed(2)),
        z: Number((mainRoom.z - 0.5).toFixed(2)),
        rotationY: 0,
        summary: "Posicionar Mesa de Centro Travertino em frente ao sofá",
      });
      operations.push({
        type: "place_furniture",
        catalogId: "luminaria-piso",
        x: Number((mainRoom.x - 1.9).toFixed(2)),
        z: Number((mainRoom.z + 0.7).toFixed(2)),
        rotationY: 0,
        summary: "Adicionar Luminária de Piso com luz quente 2700K",
      });
    }
  }

  if (lower.includes("cozinha") || lower.includes("planejad")) {
    operations.push({
      type: "place_furniture",
      catalogId: "armario-planejado",
      x: Number((mainRoom.x + 1.2).toFixed(2)),
      z: Number((mainRoom.z - 1.8).toFixed(2)),
      rotationY: 0,
      width: 2.4,
      depth: 0.62,
      height: 0.92,
      summary: "Criar bancada de Móvel Planejado Sob Medida (2,40 × 0,62 m)",
    });
    operations.push({
      type: "place_furniture",
      catalogId: "ilha-cozinha",
      x: Number((mainRoom.x + 1.2).toFixed(2)),
      z: Number((mainRoom.z - 0.4).toFixed(2)),
      rotationY: 0,
      summary: "Adicionar Ilha Gourmet com Cooktop alinhada à cozinha",
    });
  }

  if (lower.includes("gourmet") || lower.includes("churrasq")) {
    operations.push({
      type: "place_furniture",
      catalogId: "churrasqueira-gourmet",
      x: Number((secondRoom.x + 1.0).toFixed(2)),
      z: 5.2,
      rotationY: Math.PI,
      summary: "Inserir Bancada Gourmet com Churrasqueira na área externa",
    });
  }

  if (lower.includes("piscina")) {
    operations.push({
      type: "place_furniture",
      catalogId: "piscina-deck",
      x: -1.5,
      z: 6.2,
      rotationY: 0,
      summary: "Inserir Piscina Retangular com Deck na área externa (4,50 × 2,60 m)",
    });
  }

  if (lower.includes("escritório") || lower.includes("escritorio") || lower.includes("home office")) {
    operations.push({
      type: "place_furniture",
      catalogId: "mesa-escritorio",
      x: Number(secondRoom.x.toFixed(2)),
      z: Number(secondRoom.z.toFixed(2)),
      rotationY: 0,
      summary: "Inserir Estação de Trabalho + Cadeira Ergonômica",
    });
  }

  // 4. Iluminação e Fachada/Telhado
  if (lower.includes("noite") || lower.includes("noturn") || lower.includes("iluminação") || lower.includes("iluminacao")) {
    operations.push({
      type: "configure_lighting",
      sunHour: lower.includes("dia") ? 13.0 : 20.0,
      interiorLightsOn: true,
      summary: lower.includes("dia")
        ? "Ajustar iluminação solar para 13:00 com luzes de apoio"
        : "Ativar cena luminotécnica noturna (20:00) com luzes internas 2700K acesas",
    });
  }

  if (lower.includes("telhado") || lower.includes("fachada") || lower.includes("platibanda")) {
    const style = lower.includes("duas")
      ? "duas_aguas"
      : lower.includes("quatro")
      ? "quatro_aguas"
      : "platibanda";
    operations.push({
      type: "configure_roof",
      enabled: true,
      style,
      summary: `Ativar cobertura arquitetônica (${style.replace("_", " ")}) na fachada`,
    });
  }

  // Fallback construtivo quando o comando é genérico ("aproveite melhor o espaço")
  if (operations.length === 0) {
    operations.push(
      {
        type: "apply_style",
        styleId: "contemporaneo",
        summary: "Harmonizar acabamentos no estilo Contemporâneo (travertino + grafite)",
      },
      {
        type: "configure_lighting",
        sunHour: 16.5,
        interiorLightsOn: true,
        summary: "Otimizar luz natural de fim de tarde (16:30) + iluminação interna",
      },
      {
        type: "place_furniture",
        catalogId: "planta-vaso",
        x: Number((mainRoom.x - 1.5).toFixed(2)),
        z: Number((mainRoom.z - 1.5).toFixed(2)),
        rotationY: 0,
        summary: "Adicionar ponto de paisagismo interno (Ficus Lyrata)",
      }
    );
  }

  return {
    engine: "local_rule_engine",
    providerNote:
      "Motor Estruturado Local ativo (configure GEMINI_API_KEY ou OPENAI_API_KEY no servidor para usar LLM externo).",
    explanation: `Analisei ${context.rooms.length} ambiente(s) (${context.totalAreaM2.toFixed(
      2
    )} m²) e gerei ${
      operations.length
    } operação(ões) estruturada(s) preservando integralmente suas paredes e medidas.`,
    structuralGuardrailActive: true,
    operations,
  };
}
