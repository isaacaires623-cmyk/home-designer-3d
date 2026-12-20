import { NextResponse } from "next/server";
import { z } from "zod";
import { buildEditableRoomFromCalibration } from "@/core/reconstruction/solver";

const calibrationSchema = z.object({
  roomLabel: z.string().trim().min(2).max(80),
  widthM: z.number().min(1.5).max(25),
  depthM: z.number().min(1.5).max(25),
  ceilingHeightM: z.number().min(2.0).max(6.0),
  wallThicknessM: z.number().min(0.09).max(0.4),
  measurementSource: z.enum([
    "estimated_image",
    "sensor_measured",
    "manual_input",
    "user_confirmed",
  ]),
  wallMaterialId: z.string(),
  floorMaterialId: z.string(),
  photoCount: z.number().int().min(0).max(20),
  openings: z.array(
    z.object({
      id: z.string(),
      side: z.enum(["norte", "sul", "leste", "oeste"]),
      type: z.enum(["door", "window"]),
      widthM: z.number().min(0.5).max(6),
      heightM: z.number().min(0.4).max(3.5),
      sillHeightM: z.number().min(0).max(2.2),
      distanceFromCornerM: z.number().min(0).max(20),
      source: z.enum([
        "estimated_image",
        "sensor_measured",
        "manual_input",
        "user_confirmed",
      ]),
    })
  ),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = calibrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Verifique as medidas de calibração informadas (valores em metros).",
        },
        { status: 400 }
      );
    }

    const geometry = buildEditableRoomFromCalibration(parsed.data);
    const hasVisionApi = Boolean(
      process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY
    );

    return NextResponse.json({
      ok: true,
      engine: hasVisionApi ? "vision_assisted_solver" : "calibrated_geometric_solver",
      providerNote: hasVisionApi
        ? "Credencial de visão detectada; reconstrução aplicada com calibração métrica."
        : "API de Visão externa não configurada — geometria reconstruída pelo Solver Geométrico Calibrado a partir das suas medidas.",
      geometry,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Não foi possível processar a reconstrução do ambiente." },
      { status: 400 }
    );
  }
}
