import { NextResponse } from "next/server";
import { mkdir, appendFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { contactFormSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Verifique os campos obrigatórios do formulário.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const protocolo = `HD-CNT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const record = {
      protocolo,
      receivedAt: new Date().toISOString(),
      ...parsed.data,
    };

    const dataDir = process.env.VERCEL
      ? path.join(os.tmpdir(), "home-designer-3d-data")
      : path.join(process.cwd(), ".data");
    await mkdir(dataDir, { recursive: true });
    await appendFile(
      path.join(dataDir, "contact-submissions.jsonl"),
      `${JSON.stringify(record)}\n`,
      "utf8"
    );

    const hasSmtp = Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST);

    return NextResponse.json(
      {
        ok: true,
        protocolo,
        message: "Mensagem validada e registrada no servidor local com sucesso.",
        emailStatus: hasSmtp
          ? "Provedor de e-mail detectado."
          : "Envio de e-mail externo pendente de configuração SMTP/Resend.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: "Payload inválido ou erro interno ao processar a mensagem.",
      },
      { status: 400 }
    );
  }
}
