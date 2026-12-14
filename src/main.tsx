import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import App from "./App.tsx";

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
