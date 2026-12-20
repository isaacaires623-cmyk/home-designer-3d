"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { contactFormSchema } from "@/lib/validation";

interface ApiResponse {
  ok: boolean;
  protocolo?: string;
  emailStatus?: string;
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

export function ContactForm() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [perfil, setPerfil] = useState("arquiteto");
  const [assunto, setAssunto] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ApiResponse | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setResult(null);

    const parsed = contactFormSchema.safeParse({
      nome,
      email,
      perfil,
      assunto,
      mensagem,
    });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      const nextErrors: Record<string, string> = {};
      for (const [k, v] of Object.entries(flat)) {
        if (v && v[0]) nextErrors[k] = v[0];
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (response.status === 404 || response.status === 405) {
        setResult({
          ok: true,
          message:
            "Campos validados com sucesso. Em hospedagem estática (GitHub Pages), o envio ao servidor e e-mail requer backend ativo (Vercel/Supabase).",
        });
        return;
      }
      const data = (await response.json()) as ApiResponse;
      if (!response.ok || !data.ok) {
        setResult({
          ok: false,
          message:
            data.message || "Não foi possível registrar sua mensagem. Revise os campos.",
        });
      } else {
        setResult(data);
        setNome("");
        setEmail("");
        setAssunto("");
        setMensagem("");
      }
    } catch {
      setResult({
        ok: false,
        message:
          "Servidor de API indisponível neste ambiente estático. Validação dos dados concluída.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      id="contact-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-[12px] bg-[#DDE1E6] p-6 text-[#20242B] sm:p-8"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-nome"
            className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#20242B]"
          >
            Nome completo
          </label>
          <input
            id="contact-nome"
            name="nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Marina Albuquerque"
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm text-[#20242B]"
          />
          {errors.nome && (
            <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.nome}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#20242B]"
          >
            E-mail profissional ou pessoal
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@escritorio.com.br"
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm text-[#20242B]"
          />
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-perfil"
            className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#20242B]"
          >
            Perfil de atuação
          </label>
          <select
            id="contact-perfil"
            name="perfil"
            value={perfil}
            onChange={(e) => setPerfil(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm text-[#20242B]"
          >
            <option value="arquiteto">Arquiteto(a) / Escritório</option>
            <option value="designer_interiores">Designer de Interiores</option>
            <option value="construtora">Construtora / Incorporadora</option>
            <option value="proprietario">Proprietário(a) / Reforma</option>
            <option value="outro">Outro</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-assunto"
            className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#20242B]"
          >
            Assunto
          </label>
          <input
            id="contact-assunto"
            name="assunto"
            type="text"
            value={assunto}
            onChange={(e) => setAssunto(e.target.value)}
            placeholder="Ex.: Licenciamento para equipe"
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm text-[#20242B]"
          />
          {errors.assunto && (
            <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.assunto}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-mensagem"
          className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#20242B]"
        >
          Mensagem
        </label>
        <textarea
          id="contact-mensagem"
          name="mensagem"
          rows={5}
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Conte como pretende utilizar o Home Designer 3D ou qual dúvida deseja esclarecer..."
          className="mt-1.5 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] p-3.5 text-sm text-[#20242B]"
        />
        {errors.mensagem && (
          <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.mensagem}</p>
        )}
      </div>

      {result && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-[8px] p-4 text-sm ${
            result.ok
              ? "bg-[#20242B] text-[#DDE1E6]"
              : "bg-[#B92B2B]/15 text-[#7F1D1D] border border-[#B92B2B]/30"
          }`}
        >
          {result.ok ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7518]" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B92B2B]" />
          )}
          <div className="space-y-1">
            <p className="font-medium">{result.message}</p>
            {result.protocolo && (
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#9EA6B3]">
                Protocolo registrado: {result.protocolo} · {result.emailStatus}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
        <p className="text-xs text-[#20242B]/70">
          Validação real via API interna. Envio automático de e-mail externo depende
          de credenciais SMTP/Resend.
        </p>
        <Button
          id="contact-submit-btn"
          type="submit"
          variant="primary"
          size="md"
          disabled={submitting}
        >
          <Send className="h-4 w-4" />
          {submitting ? "Enviando..." : "Enviar mensagem"}
        </Button>
      </div>
    </form>
  );
}
