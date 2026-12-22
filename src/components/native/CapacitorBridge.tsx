"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";

/**
 * Integração nativa Android/iOS via Capacitor:
 * - Configura barra de status em Grafite Noturno (#20242B)
 * - Oculta splash screen após hidratação
 * - Trata o botão Voltar físico do Android com navegação natural
 */
export function CapacitorBridge() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    void StatusBar.setBackgroundColor({ color: "#20242B" }).catch(() => {});
    void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    void SplashScreen.hide().catch(() => {});

    const listenerPromise = CapApp.addListener("backButton", ({ canGoBack }) => {
      if (canGoBack && window.history.length > 1) {
        window.history.back();
      } else {
        void CapApp.exitApp();
      }
    });

    return () => {
      void listenerPromise.then((handle) => handle.remove());
    };
  }, []);

  return null;
}
