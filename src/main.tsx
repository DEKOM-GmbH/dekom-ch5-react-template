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

// npm run dev:emu: runs the full UI with the CrComLib emulator. You do not need a processor.
// A build-time constant controls the import. Thus, panel builds do not contain the emulator.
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

// window.dev in the browser console (and in eruda on a panel). Panel builds do not contain it.
if (import.meta.env.MODE !== "production") {
  import("./core/dev/devConsole").then(({ installDevConsole }) =>
    installDevConsole({
      routes: pageRoutes,
      pageJoin: joinMap.system.currentPage,
      version: __APP_VERSION__,
    }),
  );
}

// eruda: on-screen dev tools for panels (only in npm run build:dev)
if (import.meta.env.MODE === "development") {
  import("eruda").then(({ default: eruda }) => eruda.init());
}

console.info(`[App] ${projectConfig.project.name}, version ${__APP_VERSION__}`);

// Starts one time, before React. StrictMode and a new render do not start it again.
startWebXPanel(projectConfig.xpanel);

// MemoryRouter: the .ch5z runs from a subfolder on panels and processors.
// Thus, the navigation does not use the URL bar. The pages follow the page joins of the processor.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MemoryRouter>
      <main className="overflow-clip bg-background text-foreground">
        <App />
      </main>
    </MemoryRouter>
  </StrictMode>,
);
