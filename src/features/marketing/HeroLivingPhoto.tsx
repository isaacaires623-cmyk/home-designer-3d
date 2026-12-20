"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Pause, Play, Sun, Sunset } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { runViewTransition } from "@/lib/view-transition";
import { assetPath } from "@/lib/asset-path";

type AtmosphereMode = "crepusculo" | "solar";

/**
 * HERO COM FOTO VIVA NO TOPO
 * Combina fotografia arquitetônica de alta definição com:
 * 1. Movimento orgânico contínuo (Ken Burns multi-eixo)
 * 2. Parallax inercial reativo ao cursor (damped RAF lerp) e ao scroll
 * 3. Pulso sutil de iluminação arquitetônica e reflexo na lâmina d'água
 * 4. Controle real de atmosfera luminosa (Crepúsculo / Estúdio Solar) e Pausa
 */
export function HeroLivingPhoto() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const parallaxLayerRef = useRef<HTMLDivElement | null>(null);

  const [motionActive, setMotionActive] = useState(true);
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>("crepusculo");

  // Parallax inercial suave via cursor + scroll sem re-renders React
  useEffect(() => {
    if (!motionActive) {
      if (parallaxLayerRef.current) {
        parallaxLayerRef.current.style.transform = "translate3d(0px, 0px, 0)";
      }
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const target = { x: 0, y: 0, scrollY: 0 };
    const current = { x: 0, y: 0, scrollY: 0 };
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 a 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      target.x = -nx * 14;
      target.y = -ny * 9;
    };

    const handlePointerLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const tick = () => {
      const scrollPos = Math.min(window.scrollY, 900);
      target.scrollY = scrollPos * 0.16;

      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;
      current.scrollY += (target.scrollY - current.scrollY) * 0.08;

      if (parallaxLayerRef.current) {
        parallaxLayerRef.current.style.transform = `translate3d(${current.x.toFixed(
          2
        )}px, ${(current.y + current.scrollY).toFixed(2)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [motionActive]);

  const handleToggleAtmosphere = (nextMode: AtmosphereMode) => {
    if (nextMode === atmosphere) return;
    runViewTransition(() => {
      setAtmosphere(nextMode);
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Apresentação principal do Home Designer 3D"
      className="relative min-h-[calc(100svh-72px)] w-full overflow-hidden bg-[#20242B] flex items-end lg:items-center"
    >
      {/* Camada de Foto Viva com Parallax Inercial + Ken Burns */}
      <div
        ref={parallaxLayerRef}
        className="pointer-events-none absolute -inset-6 will-change-transform"
        aria-hidden="true"
      >
        <div
          className={`relative h-full w-full hd-living-photo-motion ${
            motionActive ? "" : "hd-living-photo-paused"
          }`}
        >
          <Image
            src={assetPath("/assets/hero-architecture-twilight.jpg")}
            alt="Residência contemporânea projetada com concreto grafite, grandes panos de vidro iluminados e piscina de borda infinita"
            fill
            priority
            sizes="100vw"
            className={`object-cover object-center transition-[filter] duration-700 ${
              atmosphere === "solar"
                ? "brightness-[1.18] contrast-[1.04] saturate-[0.92]"
                : "brightness-[0.92] contrast-[1.06] saturate-[1.05]"
            }`}
          />
        </div>

        {/* Pulso atmosférico suave da iluminação arquitetônica interna */}
        <div
          className={`absolute inset-0 hd-living-glow transition-opacity duration-700 ${
            motionActive ? "" : "hd-living-photo-paused"
          }`}
          style={{
            background:
              atmosphere === "crepusculo"
                ? "radial-gradient(ellipse 38% 32% at 68% 52%, rgba(255, 117, 24, 0.24) 0%, transparent 72%)"
                : "radial-gradient(ellipse 46% 38% at 64% 38%, rgba(221, 225, 230, 0.24) 0%, transparent 74%)",
            mixBlendMode: "screen",
          }}
        />

        {/* Reflexo vivo sutil sobre a lâmina d'água da piscina */}
        <div
          className={`absolute inset-x-0 bottom-0 h-[34%] hd-living-water ${
            motionActive ? "" : "hd-living-photo-paused"
          }`}
          style={{
            background:
              "linear-gradient(90deg, transparent 15%, rgba(255, 117, 24, 0.14) 55%, rgba(221, 225, 230, 0.08) 78%, transparent 95%)",
            mixBlendMode: "screen",
          }}
        />
      </div>

      {/* Vinheta fotográfica calibrada para contraste editorial sem escurecer a arquitetura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(96deg, rgba(22, 25, 31, 0.94) 0%, rgba(32, 36, 43, 0.78) 42%, rgba(32, 36, 43, 0.26) 72%, rgba(22, 25, 31, 0.45) 100%), linear-gradient(180deg, rgba(22, 25, 31, 0.35) 0%, transparent 25%, rgba(22, 25, 31, 0.88) 100%)",
        }}
      />

      {/* Conteúdo Editorial Principal */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-20 pb-28 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium uppercase tracking-[0.18em] text-[#FF7518]">
            Software Web de Arquitetura · Interiores · IA
          </p>

          <h1 className="vt-page-title mt-4 font-[family-name:var(--font-space-grotesk)] text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#DDE1E6] sm:text-5xl lg:text-[58px]">
            Projete casas e interiores com precisão métrica em 2D e 3D.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#DDE1E6]/85 sm:text-lg">
            Desenhe plantas baixas em metros reais, visualize automaticamente a
            estrutura em 3D, personalize acabamentos, ilumine ambientes e estime
            materiais em uma única plataforma comercial.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <LinkButton
              id="hero-cta-primary"
              href="/studio"
              variant="primary"
              size="lg"
            >
              Abrir Studio 2D/3D
              <ArrowRight className="h-4 w-4" />
            </LinkButton>

            <LinkButton
              id="hero-cta-secondary"
              href="/funcionalidades"
              variant="silver"
              size="lg"
            >
              Explorar arquitetura do sistema
            </LinkButton>
          </div>
        </div>
      </div>

      {/* Barra Inferior de Telemetria Arquitetônica + Controles da Foto Viva */}
      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-[#DDE1E6]/15 bg-[#16191F]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.08em] text-[#DDE1E6]/80">
            <span className="text-[#DDE1E6] font-medium">
              Cena: Residência Vila Horizonte
            </span>
            <span className="text-[#9EA6B3]">312 m²</span>
            <span className="text-[#9EA6B3]">2 Pavimentos</span>
            <span className="text-[#9EA6B3]">Unidade Interna: Metros (m)</span>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Atmosfera de iluminação da cena"
              className="inline-flex rounded-[6px] border border-[#343B47] bg-[#20242B] p-0.5"
            >
              <button
                id="hero-atmosphere-dusk"
                type="button"
                onClick={() => handleToggleAtmosphere("crepusculo")}
                aria-pressed={atmosphere === "crepusculo"}
                className={`inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  atmosphere === "crepusculo"
                    ? "bg-[#FF7518] text-[#16191F]"
                    : "text-[#9EA6B3] hover:text-[#DDE1E6]"
                }`}
              >
                <Sunset className="h-3.5 w-3.5" />
                Crepúsculo
              </button>
              <button
                id="hero-atmosphere-day"
                type="button"
                onClick={() => handleToggleAtmosphere("solar")}
                aria-pressed={atmosphere === "solar"}
                className={`inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  atmosphere === "solar"
                    ? "bg-[#DDE1E6] text-[#20242B]"
                    : "text-[#9EA6B3] hover:text-[#DDE1E6]"
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Estúdio Dia
              </button>
            </div>

            <button
              id="hero-motion-toggle"
              type="button"
              onClick={() => setMotionActive((prev) => !prev)}
              aria-pressed={!motionActive}
              title={
                motionActive
                  ? "Pausar movimento da foto viva"
                  : "Retomar movimento da foto viva"
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-[#343B47] bg-[#20242B] px-2.5 text-xs font-medium text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
            >
              {motionActive ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#FF7518]" />
                  <span className="hidden sm:inline">Foto Viva</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#DDE1E6]" />
                  <span className="hidden sm:inline">Pausado</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
