import { NextResponse } from "next/server";
import { mkdir, appendFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { supportTicketSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = supportTicketSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Verifique os campos obrigatórios da solicitação de suporte.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const protocolo = `HD-SUP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const record = {
      protocolo,
      status: "aberto",
      createdAt: new Date().toISOString(),
      ...parsed.data,
    };

    const dataDir = process.env.VERCEL
      ? path.join(os.tmpdir(), "home-designer-3d-data")
      : path.join(process.cwd(), ".data");
    await mkdir(dataDir, { recursive: true });
    await appendFile(
      path.join(dataDir, "support-tickets.jsonl"),
      `${JSON.stringify(record)}\n`,
      "utf8"
    );

    return NextResponse.json(
      {
        ok: true,
        protocolo,
        message: "Solicitação de suporte validada e registrada com sucesso.",
        storageNote:
          "Registrado localmente (migração para tabela PostgreSQL support_tickets na Etapa 2/12).",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: "Não foi possível processar a solicitação de suporte.",
      },
      { status: 400 }
    );
  }
}
