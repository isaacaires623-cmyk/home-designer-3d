import { LinkButton } from "@/components/ui/Button";
import { BrandMark } from "@/components/ui/BrandMark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#20242B] px-4 text-center text-[#DDE1E6]">
      <BrandMark />
      <p className="mt-10 font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] text-[#FF7518]">
        Erro 404 · Rota não encontrada
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
        Esta página não existe no projeto.
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#9EA6B3]">
        Verifique o endereço digitado ou retorne para a página inicial do Home
        Designer 3D.
      </p>
      <div className="mt-8 flex gap-3">
        <LinkButton href="/" variant="primary" size="md">
          Voltar ao início
        </LinkButton>
        <LinkButton href="/funcionalidades" variant="outline" size="md">
          Ver funcionalidades
        </LinkButton>
      </div>
    </div>
  );
}
