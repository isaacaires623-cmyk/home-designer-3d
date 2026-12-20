import { describe, it, expect } from "vitest";
import {
  contactFormSchema,
  supportTicketSchema,
  loginSchema,
  registerSchema,
} from "@/lib/validation";

describe("Validação de formulários (Zod)", () => {
  it("aceita envio válido de contato", () => {
    const res = contactFormSchema.safeParse({
      nome: "Marina Albuquerque",
      email: "marina@estudio.com.br",
      perfil: "arquiteto",
      assunto: "Licenciamento para escritório",
      mensagem: "Gostaria de conhecer os limites do plano Profissional para 5 arquitetos.",
    });
    expect(res.success).toBe(true);
  });

  it("rejeita contato com e-mail inválido e mensagem curta", () => {
    const res = contactFormSchema.safeParse({
      nome: "A",
      email: "invalido",
      perfil: "arquiteto",
      assunto: "Oi",
      mensagem: "Curta",
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      const fields = res.error.flatten().fieldErrors;
      expect(fields.nome).toBeDefined();
      expect(fields.email).toBeDefined();
      expect(fields.assunto).toBeDefined();
      expect(fields.mensagem).toBeDefined();
    }
  });

  it("valida solicitação de suporte com categoria e prioridade", () => {
    const res = supportTicketSchema.safeParse({
      nome: "Carlos Mendes",
      email: "carlos@obra.com.br",
      categoria: "editor_2d",
      prioridade: "alta",
      resumo: "Dúvida sobre cota de parede",
      detalhes: "Como configurar snap de 0,01m ao desenhar paredes internas?",
    });
    expect(res.success).toBe(true);
  });

  it("rejeita cadastro sem aceite explícito dos termos (LGPD)", () => {
    const res = registerSchema.safeParse({
      nome: "Ana Silva",
      email: "ana@exemplo.com.br",
      senha: "Password1",
      confirmarSenha: "Password1",
      aceiteTermos: false,
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.aceiteTermos).toBeDefined();
    }
  });

  it("exige senha forte e confirmação idêntica no cadastro", () => {
    const res = registerSchema.safeParse({
      nome: "Ana Silva",
      email: "ana@exemplo.com.br",
      senha: "Password1",
      confirmarSenha: "Password1",
      aceiteTermos: true,
    });
    expect(res.success).toBe(true);
  });

  it("valida login com e-mail e senha de 8+ caracteres", () => {
    expect(
      loginSchema.safeParse({ email: "user@test.com", senha: "Password1" }).success
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "user@test.com", senha: "123" }).success
    ).toBe(false);
  });
});
