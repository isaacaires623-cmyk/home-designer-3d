"use client";

import { useState, type FormEvent } from "react";
import { ShieldCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ViewTransitionLink } from "@/features/marketing/ViewTransitionLink";
import { loginSchema, registerSchema } from "@/lib/validation";

interface AuthShellFormProps {
  mode: "login" | "cadastro";
}

/**
 * Interface oficial de acesso da Etapa 1 com validação real (Zod) e transparência:
 * não simula autenticação nem sessão falsa. O backend real (Supabase Auth + RLS)
 * será conectado na Etapa 2.
 */
export function AuthShellForm({ mode }: AuthShellFormProps) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [aceiteTermos, setAceiteTermos] = useState(false); // Nunca pré-marcado (LGPD)
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [validatedMessage, setValidatedMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setValidatedMessage(null);

    const parsed =
      mode === "login"
        ? loginSchema.safeParse({ email, senha })
        : registerSchema.safeParse({
            nome,
            email,
            senha,
            confirmarSenha,
            aceiteTermos,
          });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(flat)) {
        if (v && v[0]) next[k] = v[0];
      }
      setErrors(next);
      return;
    }

    setValidatedMessage(
      mode === "login"
        ? "Validação dos dados concluída. A autenticação real de usuários (sessões seguras, verificação de e-mail e isolamento RLS) será ativada na Etapa 2 — nenhuma sessão simulada foi aberta."
        : "Dados e consentimento validados com sucesso. A criação persistente de contas e o registro auditável de aceite em banco de dados serão ativados na Etapa 2."
    );
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-[12px] bg-[#DDE1E6] p-6 text-[#20242B] shadow-2xl sm:p-8">
      <div className="mb-6 flex items-start gap-3 rounded-[8px] bg-[#20242B] p-4 text-xs leading-relaxed text-[#DDE1E6]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7518]" />
        <p>
          <strong className="text-[#DDE1E6]">Etapa 1 em andamento:</strong>{" "}
          validação de formulário ativa; a persistência de contas e login real
          (Supabase Auth + RLS) serão integrados na <strong>Etapa 2</strong>.
        </p>
      </div>

      <form
        id={`auth-form-${mode}`}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {mode === "cadastro" && (
          <div>
            <label
              htmlFor="auth-nome"
              className="block text-xs font-semibold uppercase tracking-[0.08em]"
            >
              Nome completo
            </label>
            <input
              id="auth-nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome completo"
              className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm text-[#20242B]"
            />
            {errors.nome && (
              <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.nome}</p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-semibold uppercase tracking-[0.08em]"
          >
            E-mail
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.com.br"
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm text-[#20242B]"
          />
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="auth-senha"
            className="block text-xs font-semibold uppercase tracking-[0.08em]"
          >
            Senha
          </label>
          <input
            id="auth-senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder={
              mode === "cadastro"
                ? "Mín. 8 caracteres, 1 maiúscula e 1 número"
                : "Digite sua senha"
            }
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm text-[#20242B]"
          />
          {errors.senha && (
            <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.senha}</p>
          )}
        </div>

        {mode === "cadastro" && (
          <>
            <div>
              <label
                htmlFor="auth-confirmar-senha"
                className="block text-xs font-semibold uppercase tracking-[0.08em]"
              >
                Confirmar senha
              </label>
              <input
                id="auth-confirmar-senha"
                type="password"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="Repita a senha"
                className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm text-[#20242B]"
              />
              {errors.confirmarSenha && (
                <p className="mt-1 text-xs font-medium text-[#B92B2B]">
                  {errors.confirmarSenha}
                </p>
              )}
            </div>

            <div className="pt-1">
              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#20242B] cursor-pointer">
                <input
                  id="auth-aceite-termos"
                  type="checkbox"
                  checked={aceiteTermos}
                  onChange={(e) => setAceiteTermos(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#FF7518]"
                />
                <span>
                  Li e concordo com os{" "}
                  <ViewTransitionLink
                    href="/juridico"
                    className="font-semibold underline hover:text-[#E8630C]"
                  >
                    Termos de Uso e Política de Privacidade (LGPD)
                  </ViewTransitionLink>{" "}
                  do Home Designer 3D.
                </span>
              </label>
              {errors.aceiteTermos && (
                <p className="mt-1 text-xs font-medium text-[#B92B2B]">
                  {errors.aceiteTermos}
                </p>
              )}
            </div>
          </>
        )}

        {validatedMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-[8px] border border-[#20242B]/20 bg-[#EDF0F4] p-3.5 text-xs leading-relaxed text-[#20242B]"
          >
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7518]" />
            <p>{validatedMessage}</p>
          </div>
        )}

        <Button
          id={`auth-submit-${mode}`}
          type="submit"
          variant="primary"
          size="lg"
          className="w-full mt-2"
        >
          {mode === "login" ? "Validar acesso" : "Validar cadastro"}
        </Button>
      </form>

      <div className="mt-6 border-t border-[#20242B]/15 pt-4 text-center text-xs text-[#20242B]/80">
        {mode === "login" ? (
          <>
            Ainda não tem conta?{" "}
            <ViewTransitionLink
              href="/cadastro"
              className="font-semibold text-[#20242B] underline hover:text-[#E8630C]"
            >
              Criar conta
            </ViewTransitionLink>
          </>
        ) : (
          <>
            Já possui uma conta?{" "}
            <ViewTransitionLink
              href="/login"
              className="font-semibold text-[#20242B] underline hover:text-[#E8630C]"
            >
              Entrar
            </ViewTransitionLink>
          </>
        )}
      </div>
    </div>
  );
}
