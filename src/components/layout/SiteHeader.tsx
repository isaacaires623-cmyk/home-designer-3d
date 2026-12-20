"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { LinkButton } from "@/components/ui/Button";
import { ViewTransitionLink } from "@/features/marketing/ViewTransitionLink";

const NAV_LINKS = [
  { href: "/funcionalidades", label: "Funcionalidades" },
  { href: "/exemplos", label: "Exemplos" },
  { href: "/planos", label: "Planos" },
  { href: "/faq", label: "FAQ" },
  { href: "/suporte", label: "Suporte" },
  { href: "/contato", label: "Contato" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="vt-site-header fixed top-0 inset-x-0 z-50 h-[72px] bg-[#20242B]/90 backdrop-blur-md border-b border-[#343B47]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <ViewTransitionLink
          id="nav-brand-home"
          href="/"
          aria-label="Home Designer 3D — Página inicial"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark />
        </ViewTransitionLink>

        <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <ViewTransitionLink
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 text-sm font-medium rounded-[6px] transition-colors ${
                  isActive
                    ? "text-[#DDE1E6] bg-[#292F38]"
                    : "text-[#9EA6B3] hover:text-[#DDE1E6] hover:bg-[#292F38]/60"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 -bottom-[17px] h-[2px] bg-[#FF7518]"
                  />
                )}
              </ViewTransitionLink>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <LinkButton id="nav-login-btn" href="/login" variant="ghost" size="sm">
            Entrar
          </LinkButton>
          <LinkButton id="nav-studio-btn" href="/studio" variant="primary" size="sm">
            Abrir Studio 2D/3D
          </LinkButton>
        </div>

        <button
          id="nav-mobile-toggle"
          type="button"
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-[#343B47] text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#16191F] border-b border-[#343B47] px-4 pt-3 pb-6 shadow-2xl">
          <nav aria-label="Navegação mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <ViewTransitionLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-[6px] px-3.5 py-3 text-sm font-medium ${
                    isActive
                      ? "bg-[#292F38] text-[#DDE1E6] border-l-2 border-[#FF7518]"
                      : "text-[#9EA6B3] hover:bg-[#20242B] hover:text-[#DDE1E6]"
                  }`}
                >
                  {item.label}
                </ViewTransitionLink>
              );
            })}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-[#343B47]">
            <LinkButton
              href="/login"
              variant="outline"
              size="md"
              className="w-full"
            >
              Entrar
            </LinkButton>
            <LinkButton
              href="/studio"
              variant="primary"
              size="md"
              className="w-full"
            >
              Studio 2D/3D
            </LinkButton>
          </div>
        </div>
      )}
    </header>
  );
}
