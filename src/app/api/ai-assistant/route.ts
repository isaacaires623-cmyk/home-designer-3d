import { NextResponse } from "next/server";
import { z } from "zod";
import {
  aiPlanResponseSchema,
  buildLocalArchitecturalPlan,
} from "@/core/ai-ops/schema";

const requestSchema = z.object({
  prompt: z.string().trim().min(3, "Descreva o comando desejado para o projeto.").max(600),
  context: z.object({
    projectName: z.string(),
    totalAreaM2: z.number(),
    rooms: z.array(
      z.object({
        label: z.string(),
        areaM2: z.number(),
        centroid: z.object({ x: z.number(), z: z.number() }),
      })
    ),
    existingFurnitureCount: z.number(),
    floorMaterialId: z.string(),
    sunHour: z.number(),
  }),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Comando inválido. Informe uma instrução clara para o projeto.",
        },
        { status: 400 }
      );
    }

    const { prompt, context } = parsed.data;

    // Integração real preparada para LLM externo quando credenciais estiverem configuradas no servidor
    const openAiKey = process.env.OPENAI_API_KEY;
    if (openAiKey) {
      try {
        const llmRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "Você é um arquiteto assistente do Home Designer 3D. Retorne estritamente JSON no formato { explanation: string, operations: AiOperation[] } usando apenas apply_style, set_floor_material, set_walls_material, configure_lighting, place_furniture, configure_roof. NUNCA altere paredes estruturais ou medidas.",
              },
              {
                role: "user",
                content: JSON.stringify({ prompt, context }),
              },
            ],
          }),
        });

        if (llmRes.ok) {
          const data = (await llmRes.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const rawJson = data.choices?.[0]?.message?.content;
          if (rawJson) {
            const candidate = JSON.parse(rawJson) as {
              explanation?: string;
              operations?: unknown[];
            };
            const validated = aiPlanResponseSchema.safeParse({
              engine: "external_llm",
              providerNote: "Conectado à API OpenAI (gpt-4o-mini) com validação Zod.",
              explanation:
                candidate.explanation ??
                "Plano estruturado gerado por LLM externo preservando suas medidas.",
              structuralGuardrailActive: true,
              operations: candidate.operations ?? [],
            });
            if (validated.success && validated.data.operations.length > 0) {
              return NextResponse.json({ ok: true, plan: validated.data });
            }
          }
        }
      } catch {
        // Fallback seguro para o motor estruturado local
      }
    }

    const localPlan = buildLocalArchitecturalPlan(prompt, context);
    return NextResponse.json({ ok: true, plan: localPlan });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Erro ao interpretar solicitação do assistente." },
      { status: 400 }
    );
  }
}
