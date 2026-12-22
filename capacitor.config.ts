import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "br.com.homedesigner3d.app",
  appName: "Home Designer 3D",
  webDir: "out",
  backgroundColor: "#20242B",
  android: {
    allowMixedContent: false,
    backgroundColor: "#20242B",
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: "#20242B",
      androidSplashResourceName: "splash",
      showSpinner: false,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#20242B",
    },
  },
};

export default config;
