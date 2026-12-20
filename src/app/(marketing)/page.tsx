import { ArrowRight, Ruler, Boxes, ShieldCheck, Layers } from "lucide-react";
import { HeroLivingPhoto } from "@/features/marketing/HeroLivingPhoto";
import { WorkflowTabs } from "@/features/marketing/WorkflowTabs";
import { ExamplesGallery } from "@/features/marketing/ExamplesGallery";
import { PricingSection } from "@/features/marketing/PricingSection";
import { FaqAccordion } from "@/features/marketing/FaqAccordion";
import { LinkButton } from "@/components/ui/Button";

const FOUNDATION_METRICS = [
  {
    icon: Ruler,
    titulo: "Escala em Metros Reais",
    valor: "0,01 m",
    descricao:
      "Paredes com espessura, altura, junções reais e cotas exatas — sem distorções entre 2D e 3D.",
  },
  {
    icon: Layers,
    titulo: "Núcleo Único 2D ↔ 3D",
    valor: "1 Modelo",
    descricao:
      "Qualquer porta, janela ou parede alterada na planta baixa atualiza a cena 3D automaticamente.",
  },
  {
    icon: Boxes,
    titulo: "Objetos 3D GLB Reais",
    valor: "12 Categorias",
    descricao:
      "Biblioteca tridimensional verdadeira com dimensões, colisões controladas e materiais PBR.",
  },
  {
    icon: ShieldCheck,
    titulo: "Segurança & LGPD",
    valor: "RLS + Auditoria",
    descricao:
      "Projetos isolados por conta, consentimento auditável e transparência sobre estimativas técnicas.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* 1. HERO COM FOTO VIVA NO TOPO */}
      <HeroLivingPhoto />

      {/* 2. APRESENTAÇÃO DO PRODUTO — FAIXA DE ENGENHARIA */}
      <section
        id="apresentacao"
        className="border-b border-[#343B47] bg-[#16191F] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
                Engenharia de Produto Real
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold leading-tight tracking-[-0.025em] text-[#DDE1E6] sm:text-4xl">
                Projetado como software profissional de arquitetura, acessível no
                navegador.
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#9EA6B3] sm:text-base lg:col-span-5">
              O Home Designer 3D une precisão métrica de planta baixa, modelagem
              3D interativa, reconstrução calibrada de ambientes reais, IA
              estruturada e estimativa de custos em uma plataforma escalável.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FOUNDATION_METRICS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.titulo}
                  className="rounded-[10px] border border-[#343B47] bg-[#20242B] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#292F38] text-[#FF7518] border border-[#343B47]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold text-[#DDE1E6]">
                      {item.valor}
                    </span>
                  </div>
                  <h3 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#DDE1E6]">
                    {item.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9EA6B3]">
                    {item.descricao}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FUNCIONALIDADES E DEMONSTRAÇÃO DO FLUXO DE TRABALHO */}
      <section
        id="fluxo-arquitetonico"
        className="border-b border-[#343B47] bg-[#20242B] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
                Fluxo Integrado
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold tracking-[-0.025em] text-[#DDE1E6] sm:text-4xl">
                Do terreno em branco ao orçamento detalhado por ambiente.
              </h2>
            </div>
            <LinkButton href="/funcionalidades" variant="outline" size="md">
              Ver todos os 8 módulos
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </div>

          <WorkflowTabs />
        </div>
      </section>

      {/* 4. EXEMPLOS DE PROJETOS */}
      <section
        id="exemplos"
        className="border-b border-[#343B47] bg-[#16191F] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
                Exemplos de Referência
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold tracking-[-0.025em] text-[#DDE1E6] sm:text-4xl">
                Casas completas, interiores sob medida e áreas externas.
              </h2>
            </div>
            <LinkButton href="/exemplos" variant="outline" size="md">
              Explorar galeria completa
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </div>

          <ExamplesGallery showFilters={false} />
        </div>
      </section>

      {/* 5. PLANOS E PREÇOS */}
      <section
        id="planos"
        className="border-b border-[#343B47] bg-[#20242B] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
                Planos e Assinaturas
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold tracking-[-0.025em] text-[#DDE1E6] sm:text-4xl">
                Estrutura comercial transparente para iniciantes e escritórios.
              </h2>
            </div>
            <LinkButton href="/planos" variant="outline" size="md">
              Comparar todos os limites
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </div>

          <PricingSection compact />
        </div>
      </section>

      {/* 6. PERGUNTAS FREQUENTES */}
      <section
        id="faq"
        className="border-b border-[#343B47] bg-[#16191F] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
                Transparência Técnica
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold tracking-[-0.025em] text-[#DDE1E6]">
                Perguntas frequentes
              </h2>
            </div>
            <LinkButton href="/faq" variant="ghost" size="sm">
              Ver todas as perguntas
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
          </div>

          <FaqAccordion limit={4} />
        </div>
      </section>

      {/* 7. CTA FINAL — SUPERFÍCIE PRATA NEVA (30% DA IDENTIDADE) */}
      <section className="bg-[#DDE1E6] py-16 text-[#20242B] sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.14em] text-[#20242B]/70">
              Pronto para começar?
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold tracking-[-0.025em] text-[#20242B] sm:text-4xl">
              Traga precisão métrica e visualização 3D para o seu próximo projeto.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#20242B]/80 sm:text-base">
              Crie sua conta ou fale com nossa equipe técnica para acompanhar o
              lançamento completo das etapas de edição 2D, 3D, IA e escaneamento.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <LinkButton id="footer-cta-signup" href="/cadastro" variant="primary" size="lg">
              Criar conta gratuita
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton id="footer-cta-contact" href="/contato" variant="dark" size="lg">
              Falar com a equipe
            </LinkButton>
          </div>
        </div>
      </section>
    </div>
  );
}
