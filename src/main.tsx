import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import App from "./App.tsx";
import { projectConfig } from "./config";
import { startTheme } from "./core/theme";
import { startWebXPanel } from "./core/xpanel";
import { joinMap } from "./joins";
import { pageRoutes } from "./routes";

document.documentElement.style.fontSize = `${projectConfig.ui.rootFontSize}px`;
startTheme(projectConfig.ui.theme);

// npm run dev:emu: run the whole UI against the CrComLib emulator, no processor needed.
// The import is behind a build-time constant, so panel builds don't contain the emulator.
if (import.meta.env.MODE === "emulator") {
  Promise.all([import("./core/emulator"), import("./emulatorScenario")]).then(
    ([{ startEmulator }, scenario]) =>
      startEmulator({
        scenario: scenario.emulatorScenario,
        delayedEvents: scenario.emulatorDelayedEvents,
        periodicEvents: scenario.emulatorPeriodicEvents,
        startPresets: scenario.emulatorStartPresets,
        presetName: import.meta.env.VITE_EMULATOR_PRESET,
      }),
  );
}

// window.dev in the browser console (and in eruda on a panel); not in panel builds
if (import.meta.env.MODE !== "production") {
  import("./core/dev/devConsole").then(({ installDevConsole }) =>
    installDevConsole({
      routes: pageRoutes,
      pageJoin: joinMap.system.currentPage,
      version: __APP_VERSION__,
    }),
  );
}

// eruda: on-screen dev tools for panels (npm run build:dev only)
if (import.meta.env.MODE === "development") {
  import("eruda").then(({ default: eruda }) => eruda.init());
}

console.info(`[App] ${projectConfig.project.name}, version ${__APP_VERSION__}`);

// Once, before React: never re-initialised by StrictMode or a re-render
startWebXPanel(projectConfig.xpanel);

// MemoryRouter: the .ch5z runs from a sub folder on panels and processors,
// so the URL bar is never used for navigation. Pages follow the processor's page joins.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MemoryRouter>
      <main className="overflow-clip bg-background text-foreground">
        <App />
      </main>
    </MemoryRouter>
  </StrictMode>,
);
