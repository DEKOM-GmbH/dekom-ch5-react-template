import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import App from "./App.tsx";

// npm run dev:emu: run the whole UI against the CrComLib emulator, no processor needed.
// The import is behind a build-time constant, so panel builds don't contain the emulator.
if (import.meta.env.MODE === "emulator") {
  import("./emulator/startEmulator").then(({ startEmulator }) =>
    startEmulator(),
  );
}

// MemoryRouter: the .ch5z runs from a sub folder on panels and processors,
// so the URL bar is never used for navigation. Pages follow the processor's page join.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MemoryRouter>
      <main className="overflow-clip">
        <App />
      </main>
    </MemoryRouter>
  </StrictMode>,
);
