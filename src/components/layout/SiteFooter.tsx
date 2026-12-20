import { BrandMark } from "@/components/ui/BrandMark";
import { ViewTransitionLink } from "@/features/marketing/ViewTransitionLink";
import { SITE_META } from "@/lib/site-data";

export function SiteFooter() {
  return (
    <footer className="bg-[#16191F] border-t border-[#343B47] text-[#DDE1E6]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <BrandMark />
            <p className="max-w-sm text-sm leading-relaxed text-[#9EA6B3]">
              Plataforma profissional de arquitetura, design de interiores e
              visualização tridimensional construída sobre medidas reais em
              metros e engenharia modular.
            </p>
            <div className="flex items-center gap-2 pt-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#9EA6B3]">
              <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#20242B] border border-[#343B47]" />
              <span>#20242B</span>
              <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#DDE1E6] ml-2" />
              <span>#DDE1E6</span>
              <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#FF7518] ml-2" />
              <span>#FF7518</span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[#DDE1E6]">
              Plataforma
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9EA6B3]">
              <li>
                <ViewTransitionLink href="/funcionalidades" className="hover:text-[#DDE1E6] transition-colors">
                  Funcionalidades
                </ViewTransitionLink>
              </li>
              <li>
                <ViewTransitionLink href="/exemplos" className="hover:text-[#DDE1E6] transition-colors">
                  Exemplos de Projetos
                </ViewTransitionLink>
              </li>
              <li>
                <ViewTransitionLink href="/planos" className="hover:text-[#DDE1E6] transition-colors">
                  Planos e Preços
                </ViewTransitionLink>
              </li>
              <li>
                <ViewTransitionLink href="/faq" className="hover:text-[#DDE1E6] transition-colors">
                  Perguntas Frequentes
                </ViewTransitionLink>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[#DDE1E6]">
              Acesso e Suporte
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9EA6B3]">
              <li>
                <ViewTransitionLink href="/cadastro" className="hover:text-[#DDE1E6] transition-colors">
                  Criar conta
                </ViewTransitionLink>
              </li>
              <li>
                <ViewTransitionLink href="/login" className="hover:text-[#DDE1E6] transition-colors">
                  Entrar na conta
                </ViewTransitionLink>
              </li>
              <li>
                <ViewTransitionLink href="/suporte" className="hover:text-[#DDE1E6] transition-colors">
                  Central de Suporte
                </ViewTransitionLink>
              </li>
              <li>
                <ViewTransitionLink href="/contato" className="hover:text-[#DDE1E6] transition-colors">
                  Contato Comercial
                </ViewTransitionLink>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[#DDE1E6]">
              Jurídico e Transparência
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9EA6B3]">
              <li>
                <ViewTransitionLink href="/juridico" className="hover:text-[#DDE1E6] transition-colors">
                  Central Jurídica e LGPD
                </ViewTransitionLink>
              </li>
              <li className="text-xs leading-relaxed text-[#9EA6B3]/80 pt-1">
                Estimativas dimensionais por fotografia, renderizações e orçamentos
                não substituem projetos executivos ou responsabilidade técnica
                profissional (CAU/CREA).
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#343B47] pt-6 sm:flex-row sm:items-center sm:justify-between text-xs text-[#9EA6B3]">
          <p>
            © 2026 {SITE_META.nome}. Todos os direitos reservados.
          </p>
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px]">
            Etapa 1 · Fundação, Identidade Visual e Site Institucional
          </p>
        </div>
      </div>
    </footer>
  );
}
