import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import App from "./App.tsx";
import { projectConfig } from "./config";
import { startTheme } from "./core/theme";
import { startWebXPanel } from "./core/xpanel";

document.documentElement.style.fontSize = `${projectConfig.ui.rootFontSize}px`;
startTheme(projectConfig.ui.theme);

// npm run dev:emu: run the whole UI against the CrComLib emulator, no processor needed.
// The import is behind a build-time constant, so panel builds don't contain the emulator.
if (import.meta.env.MODE === "emulator") {
  Promise.all([import("./core/emulator"), import("./emulatorScenario")]).then(
    ([
      { startEmulator },
      { emulatorScenario, emulatorDelayedEvents, emulatorPeriodicEvents },
    ]) =>
      startEmulator(
        emulatorScenario,
        emulatorDelayedEvents,
        emulatorPeriodicEvents,
      ),
  );
}

// eruda: on-screen dev tools for panels (npm run build:dev only)
if (import.meta.env.MODE === "development") {
  import("eruda").then(({ default: eruda }) => eruda.init());
}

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
