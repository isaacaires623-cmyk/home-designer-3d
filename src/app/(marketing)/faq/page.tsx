import type { Metadata } from "next";
import { FaqAccordion } from "@/features/marketing/FaqAccordion";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Perguntas Frequentes",
  description:
    "Tire dúvidas sobre o funcionamento do Home Designer 3D, editor 2D/3D em metros, escaneamento por câmera, inteligência artificial, planos e conformidade LGPD.",
};

export default function FaqPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
          Base de Esclarecimentos
        </p>
        <h1 className="vt-page-title mt-3 font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-[-0.03em] text-[#DDE1E6] sm:text-5xl">
          Perguntas frequentes
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#9EA6B3]">
          Respostas diretas sobre arquitetura técnica, precisão de medidas,
          limitações de dispositivos e privacidade de dados.
        </p>

        <div className="mt-10">
          <FaqAccordion enableSearch />
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[10px] border border-[#343B47] bg-[#16191F] p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#DDE1E6]">
              Não encontrou sua resposta?
            </h2>
            <p className="mt-1 text-sm text-[#9EA6B3]">
              Abra uma solicitação na Central de Suporte ou envie uma mensagem
              pela página de Contato.
            </p>
          </div>
          <div className="flex gap-3">
            <LinkButton href="/suporte" variant="primary" size="sm">
              Abrir suporte
            </LinkButton>
            <LinkButton href="/contato" variant="outline" size="sm">
              Contato
            </LinkButton>
          </div>
        </div>
      </div>
    </div>
  );
}
