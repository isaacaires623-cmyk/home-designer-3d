import { describe, it, expect } from "vitest";
import { POST as postContact } from "@/app/api/contact/route";
import { POST as postSupport } from "@/app/api/support/route";

describe("Route Handlers /api/contact e /api/support", () => {
  it("retorna 400 para payload de contato inválido", async () => {
    const req = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: "A", email: "errado" }),
    });
    const res = await postContact(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.ok).toBe(false);
  });

  it("retorna 201 com protocolo real para contato válido", async () => {
    const req = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Teste Arquitetura",
        email: "teste@homedesigner3d.com.br",
        perfil: "arquiteto",
        assunto: "Teste automatizado",
        mensagem: "Mensagem válida enviada pelo teste automatizado da Etapa 1.",
      }),
    });
    const res = await postContact(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.protocolo).toMatch(/^HD-CNT-[A-F0-9]{6}$/);
  });

  it("retorna 201 com protocolo real para suporte válido", async () => {
    const req = new Request("http://localhost:3000/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Teste Suporte",
        email: "suporte@homedesigner3d.com.br",
        categoria: "editor_3d",
        prioridade: "normal",
        resumo: "Dúvida técnica de teste",
        detalhes: "Detalhes suficientes para validar o registro de protocolo do chamado.",
      }),
    });
    const res = await postSupport(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.protocolo).toMatch(/^HD-SUP-[A-F0-9]{6}$/);
  });
});
