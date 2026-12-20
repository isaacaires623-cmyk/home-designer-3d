/**
 * Executa uma atualização de UI/navegação utilizando a View Transitions API nativa
 * quando disponível e respeitando a preferência de movimento reduzido do usuário.
 */
export function runViewTransition(updateCallback: () => void | Promise<void>): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    void updateCallback();
    return;
  }

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const startTransition = (
    document as Document & {
      startViewTransition?: (cb: () => void | Promise<void>) => unknown;
    }
  ).startViewTransition;

  if (prefersReducedMotion || typeof startTransition !== "function") {
    void updateCallback();
    return;
  }

  try {
    startTransition.call(document, () => updateCallback());
  } catch {
    void updateCallback();
  }
}
