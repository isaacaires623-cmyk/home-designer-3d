import { describe, it, expect, vi, afterEach } from "vitest";
import { runViewTransition } from "@/lib/view-transition";

describe("runViewTransition", () => {
  afterEach(() => {
    Reflect.deleteProperty(document, "startViewTransition");
    vi.restoreAllMocks();
  });

  it("executa callback diretamente quando startViewTransition não existe", () => {
    Reflect.deleteProperty(document, "startViewTransition");
    const cb = vi.fn();
    runViewTransition(cb);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("utiliza document.startViewTransition quando suportado e sem reduced-motion", () => {
    const cb = vi.fn();
    const startMock = vi.fn((fn: () => void | Promise<void>) => {
      void fn();
      return {
        finished: Promise.resolve(),
        ready: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
      };
    });

    Object.defineProperty(document, "startViewTransition", {
      value: startMock,
      configurable: true,
      writable: true,
    });

    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: false,
    } as MediaQueryList);

    runViewTransition(cb);
    expect(startMock).toHaveBeenCalledTimes(1);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("pula a transição animada quando prefers-reduced-motion está ativo", () => {
    const cb = vi.fn();
    const startMock = vi.fn();

    Object.defineProperty(document, "startViewTransition", {
      value: startMock,
      configurable: true,
      writable: true,
    });

    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
    } as MediaQueryList);

    runViewTransition(cb);
    expect(startMock).not.toHaveBeenCalled();
    expect(cb).toHaveBeenCalledTimes(1);
  });
});
