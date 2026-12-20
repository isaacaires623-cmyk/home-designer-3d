import type { Metadata } from "next";
import { Compass, Layers, ScanLine, CreditCard } from "lucide-react";
import { SupportForm } from "@/features/marketing/SupportForm";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Suporte",
  description:
    "Central de Suporte do Home Designer 3D: orientações sobre editor 2D, 3D, escaneamento, assinaturas e abertura de chamados.",
};

const QUICK_GUIDES = [
  {
    icon: Layers,
    titulo: "Editor 2D & Medidas",
    descricao:
      "Unidade interna em metros, snap configurável, cotas e vínculo de portas/janelas às paredes.",
  },
  {
    icon: Compass,
    titulo: "Motor 3D & Câmeras",
    descricao:
      "Sincronização instantânea com o 2D, visão dividida, corte de tetos e caminhada virtual.",
  },
  {
    icon: ScanLine,
    titulo: "Escaneamento & Calibração",
    descricao:
      "Captura guiada por cômodo e calibração manual diferenciando medidas estimadas vs confirmadas.",
  },
  {
    icon: CreditCard,
    titulo: "Assinaturas & LGPD",
    descricao:
      "Limites por plano, gestão de privacidade, histórico de aceites e cancelamento transparente.",
  },
];

export default function SuportePage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
            Central de Ajuda Inicial
          </p>
          <h1 className="vt-page-title mt-3 font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-[-0.03em] text-[#DDE1E6] sm:text-5xl">
            Suporte técnico e abertura de solicitações.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#9EA6B3]">
            Consulte os tópicos principais ou registre uma solicitação com número
            de protocolo. A central completa com acompanhamento por conta e
            painel de atendimento administrativo será expandida na Etapa 12.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_GUIDES.map((g) => {
            const Icon = g.icon;
            return (
              <div
                key={g.titulo}
                className="rounded-[10px] border border-[#343B47] bg-[#16191F] p-5"
              >
                <Icon className="h-5 w-5 text-[#FF7518]" />
                <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[#DDE1E6]">
                  {g.titulo}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9EA6B3]">
                  {g.descricao}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SupportForm />
          </div>
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-[10px] border border-[#343B47] bg-[#16191F] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#DDE1E6]">
                Dúvidas rápidas?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#9EA6B3]">
                Antes de abrir um chamado, confira nossa seção de perguntas
                frequentes com filtro por assunto.
              </p>
              <div className="mt-4">
                <LinkButton href="/faq" variant="outline" size="sm">
                  Acessar FAQ completo
                </LinkButton>
              </div>
            </div>

            <div className="rounded-[10px] border border-[#343B47] bg-[#16191F] p-6">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#DDE1E6]">
                Privacidade e Dados
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#9EA6B3]">
                Consulte a estrutura jurídica e de conformidade LGPD prevista
                para a plataforma.
              </p>
              <div className="mt-4">
                <LinkButton href="/juridico" variant="ghost" size="sm">
                  Ver documentos institucionais
                </LinkButton>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
