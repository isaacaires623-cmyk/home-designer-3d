"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, AlertCircle, LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { supportTicketSchema } from "@/lib/validation";

interface SupportApiResponse {
  ok: boolean;
  protocolo?: string;
  message?: string;
  storageNote?: string;
}

export function SupportForm() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [categoria, setCategoria] = useState("editor_2d");
  const [prioridade, setPrioridade] = useState("normal");
  const [resumo, setResumo] = useState("");
  const [detalhes, setDetalhes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<SupportApiResponse | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setResult(null);

    const parsed = supportTicketSchema.safeParse({
      nome,
      email,
      categoria,
      prioridade,
      resumo,
      detalhes,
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
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (response.status === 404 || response.status === 405) {
        setResult({
          ok: true,
          message:
            "Solicitação validada com sucesso. Em hospedagem estática (GitHub Pages), o registro persistente de chamados requer backend ativo (Vercel/Supabase).",
        });
        return;
      }
      const data = (await response.json()) as SupportApiResponse;
      if (!response.ok || !data.ok) {
        setResult({
          ok: false,
          message: data.message || "Falha ao registrar o chamado.",
        });
      } else {
        setResult(data);
        setResumo("");
        setDetalhes("");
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
      id="support-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-[12px] bg-[#DDE1E6] p-6 text-[#20242B] sm:p-8"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="support-nome"
            className="block text-xs font-semibold uppercase tracking-[0.08em]"
          >
            Seu nome
          </label>
          <input
            id="support-nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome completo"
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm"
          />
          {errors.nome && (
            <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.nome}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="support-email"
            className="block text-xs font-semibold uppercase tracking-[0.08em]"
          >
            E-mail para retorno
          </label>
          <input
            id="support-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com.br"
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm"
          />
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="support-categoria"
            className="block text-xs font-semibold uppercase tracking-[0.08em]"
          >
            Área do atendimento
          </label>
          <select
            id="support-categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm"
          >
            <option value="editor_2d">Editor de Planta Baixa 2D</option>
            <option value="editor_3d">Editor 3D e Biblioteca</option>
            <option value="escaneamento">Escaneamento e Reconstrução</option>
            <option value="renderizacao">Renderização e Exportação</option>
            <option value="assinaturas">Planos e Assinaturas</option>
            <option value="conta_privacidade">Conta e Privacidade (LGPD)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="support-prioridade"
            className="block text-xs font-semibold uppercase tracking-[0.08em]"
          >
            Prioridade
          </label>
          <select
            id="support-prioridade"
            value={prioridade}
            onChange={(e) => setPrioridade(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm"
          >
            <option value="normal">Normal</option>
            <option value="alta">Alta (Impacto em projeto ativo)</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="support-resumo"
          className="block text-xs font-semibold uppercase tracking-[0.08em]"
        >
          Resumo da solicitação
        </label>
        <input
          id="support-resumo"
          type="text"
          value={resumo}
          onChange={(e) => setResumo(e.target.value)}
          placeholder="Ex.: Dúvida sobre calibração de medidas no escaneamento"
          className="mt-1.5 h-11 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] px-3.5 text-sm"
        />
        {errors.resumo && (
          <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.resumo}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="support-detalhes"
          className="block text-xs font-semibold uppercase tracking-[0.08em]"
        >
          Detalhes técnicos
        </label>
        <textarea
          id="support-detalhes"
          rows={4}
          value={detalhes}
          onChange={(e) => setDetalhes(e.target.value)}
          placeholder="Descreva o cenário, dispositivo utilizado e o que precisa resolver..."
          className="mt-1.5 w-full rounded-[6px] border border-[#BCC3CE] bg-[#EDF0F4] p-3.5 text-sm"
        />
        {errors.detalhes && (
          <p className="mt-1 text-xs font-medium text-[#B92B2B]">{errors.detalhes}</p>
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
                Chamado: {result.protocolo} · {result.storageNote}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <Button
          id="support-submit-btn"
          type="submit"
          variant="primary"
          size="md"
          disabled={submitting}
        >
          <LifeBuoy className="h-4 w-4" />
          {submitting ? "Registrando..." : "Abrir solicitação de suporte"}
        </Button>
      </div>
    </form>
  );
}
