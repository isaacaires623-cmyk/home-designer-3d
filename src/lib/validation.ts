import { z } from "zod";

export const contactFormSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "Informe seu nome completo (mínimo 2 caracteres).")
    .max(120, "O nome pode ter no máximo 120 caracteres."),
  email: z
    .string()
    .trim()
    .email("Informe um endereço de e-mail válido.")
    .max(160, "E-mail muito longo."),
  perfil: z.enum([
    "arquiteto",
    "designer_interiores",
    "construtora",
    "proprietario",
    "outro",
  ]),
  assunto: z
    .string()
    .trim()
    .min(4, "Informe o assunto da mensagem.")
    .max(140, "O assunto pode ter no máximo 140 caracteres."),
  mensagem: z
    .string()
    .trim()
    .min(15, "Escreva uma mensagem com pelo menos 15 caracteres.")
    .max(2500, "A mensagem excede o limite de 2.500 caracteres."),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const supportTicketSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(120, "Nome muito longo."),
  email: z
    .string()
    .trim()
    .email("Informe um e-mail válido."),
  categoria: z.enum([
    "editor_2d",
    "editor_3d",
    "escaneamento",
    "renderizacao",
    "assinaturas",
    "conta_privacidade",
  ]),
  prioridade: z.enum(["normal", "alta"]),
  resumo: z
    .string()
    .trim()
    .min(6, "Descreva brevemente o problema ou dúvida.")
    .max(160, "Resumo muito longo."),
  detalhes: z
    .string()
    .trim()
    .min(15, "Forneça detalhes suficientes para o atendimento.")
    .max(3000, "Os detalhes excedem o limite permitido."),
});

export type SupportTicketInput = z.infer<typeof supportTicketSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  senha: z.string().min(8, "A senha deve ter no mínimo 8 caracteres."),
});

export const registerSchema = z
  .object({
    nome: z.string().trim().min(2, "Informe seu nome completo."),
    email: z.string().trim().email("Informe um e-mail válido."),
    senha: z
      .string()
      .min(8, "A senha deve ter no mínimo 8 caracteres.")
      .regex(/[A-Z]/, "Inclua ao menos uma letra maiúscula.")
      .regex(/[0-9]/, "Inclua ao menos um número."),
    confirmarSenha: z.string(),
    aceiteTermos: z.boolean().refine((val) => val === true, {
      message: "É obrigatório aceitar os Termos de Uso e a Política de Privacidade.",
    }),
  })
  .refine((data) => data.senha === data.confirmarSenha, {
    message: "As senhas informadas não coincidem.",
    path: ["confirmarSenha"],
  });
