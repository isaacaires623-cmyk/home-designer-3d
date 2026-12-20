import type { Metadata } from "next";
import { Mail, Clock, Building2 } from "lucide-react";
import { ContactForm } from "@/features/marketing/ContactForm";
import { SITE_META } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Contato",
  description:
    "Entre em contato com a equipe do Home Designer 3D para licenciamento, parcerias comerciais ou dúvidas técnicas.",
};

export default function ContatoPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
                Atendimento Institucional
              </p>
              <h1 className="vt-page-title mt-3 font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold tracking-[-0.03em] text-[#DDE1E6]">
                Fale com a equipe do Home Designer 3D.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#9EA6B3] sm:text-base">
                Envie sua mensagem sobre planos corporativos, arquitetura da
                plataforma, integrações ou solicitações institucionais.
              </p>
            </div>

            <div className="space-y-4 border-t border-[#343B47] pt-6">
              <div className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[#292F38] text-[#FF7518] border border-[#343B47]">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#DDE1E6]">
                    E-mail Comercial
                  </h2>
                  <p className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#9EA6B3]">
                    {SITE_META.emailContato}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[#292F38] text-[#FF7518] border border-[#343B47]">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#DDE1E6]">
                    Horário de Atendimento
                  </h2>
                  <p className="mt-0.5 text-xs text-[#9EA6B3]">
                    Segunda a sexta, das 09h às 18h (horário de Brasília)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[#292F38] text-[#FF7518] border border-[#343B47]">
                  <Building2 className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#DDE1E6]">
                    Escritórios e Construtoras
                  </h2>
                  <p className="mt-0.5 text-xs text-[#9EA6B3]">
                    Estrutura preparada para bibliotecas próprias GLB e relatórios
                    personalizados no plano Avançado.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
