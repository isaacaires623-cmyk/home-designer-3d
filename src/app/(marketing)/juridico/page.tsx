import type { Metadata } from "next";
import { Shield, FileText, AlertTriangle } from "lucide-react";
import { LEGAL_DOCUMENTS_INDEX } from "@/lib/site-data";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Central Jurídica e LGPD",
  description:
    "Índice dos 10 documentos institucionais, privacidade (LGPD) e avisos sobre limitações técnicas do Home Designer 3D.",
};

export default function JuridicoPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
          Governança · LGPD · Transparência
        </p>
        <h1 className="vt-page-title mt-3 font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-[-0.03em] text-[#DDE1E6] sm:text-5xl">
          Documentação Institucional e Jurídica
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#9EA6B3]">
          O Home Designer 3D prevê governança documental versionada com registro
          real de consentimento (sem caixas pré-marcadas), controle de cookies e
          atendimento aos direitos do titular conforme a LGPD (Lei nº 13.709/2018).
        </p>

        <div className="mt-8 flex items-start gap-3.5 rounded-[10px] border border-[#FF7518]/40 bg-[#16191F] p-5 text-sm text-[#DDE1E6]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7518]" />
          <p className="leading-relaxed text-[#DDE1E6]/90">
            <strong>Aviso sobre Limitações Técnicas:</strong> medidas estimadas
            por fotografias, reconstruções assistidas por IA, renderizações e
            estimativas de orçamento são ferramentas de apoio visual e
            planejamento — <strong>não substituem</strong> levantamentos
            técnicos, projetos executivos ou responsabilidade técnica de
            arquitetos e engenheiros (CAU/CREA) quando exigidos.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {LEGAL_DOCUMENTS_INDEX.map((doc, idx) => (
            <div
              key={doc}
              className="flex items-start justify-between gap-4 rounded-[10px] border border-[#343B47] bg-[#DDE1E6] p-5 text-[#20242B]"
            >
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7518]" />
                <div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#20242B]/65">
                    Documento {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-base font-semibold">
                    {doc}
                  </h2>
                </div>
              </div>
              <Badge tone="dark">Etapa 11</Badge>
            </div>
          ))}
        </div>

        <div className="mt-10 flex items-start gap-3 rounded-[10px] border border-[#343B47] bg-[#16191F] p-6 text-xs leading-relaxed text-[#9EA6B3]">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#DDE1E6]" />
          <p>
            A redação integral das 10 minutas estruturadas, o versionamento em
            banco de dados, a solicitação automática de reaceite e o portal de
            direitos do titular serão implementados na <strong>Etapa 11</strong>.
            Antes do lançamento comercial, todas as minutas deverão passar por
            revisão de advogado especializado.
          </p>
        </div>
      </div>
    </div>
  );
}
