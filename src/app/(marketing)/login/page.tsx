import type { Metadata } from "next";
import { AuthShellForm } from "@/features/auth/AuthShellForm";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse sua conta no Home Designer 3D.",
};

export default function LoginPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md text-center mb-8">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.16em] text-[#FF7518]">
            Acesso à Conta
          </p>
          <h1 className="vt-page-title mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-semibold tracking-[-0.025em] text-[#DDE1E6] sm:text-4xl">
            Entrar no Home Designer 3D
          </h1>
          <p className="mt-2.5 text-sm text-[#9EA6B3]">
            Gerencie seus projetos residenciais, plantas 2D, modelos 3D e
            orçamentos com segurança.
          </p>
        </div>

        <AuthShellForm mode="login" />
      </div>
    </div>
  );
}
