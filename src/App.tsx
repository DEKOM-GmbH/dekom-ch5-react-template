import "./assets/css/App.css"; // Your CSS
import { useMemo } from "react";
import useWebXPanel from "./hooks/useWebXPanel";
import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { useNavigate, useHref, Routes, Route } from "react-router";
import { CrProgressBar } from "./components/CrProgressBar";
import PageStart from "./pages/PageStart";
import PageMain from "./pages/PageMain";
import ContentMain from "./pages/ContentMain";
import CrPageRouter from "./components/CrPageRouter";
import CrToastSpawner from "./components/CrToastSpawner";

// Initialize eruda for panel/app debugging capabilities (in dev mode only)
if (import.meta.env.MODE === "development") {
  import("eruda").then(({ default: eruda }) => {
    eruda.init();
  });
}

function App() {
  const navigate = useNavigate();

  const webXPanelConfig = useMemo(
    () => ({
      ipId: "0x10",
      host: "0.0.0.0",
      roomId: "",
      authToken: "",
    }),
    [],
  ); // Dependencies array is empty, so this object is created only once

  useWebXPanel(webXPanelConfig);

  return (
    <HeroUIProvider navigate={navigate} useHref={useHref} disableAnimation>
      <ToastProvider />

      <CrPageRouter />
      <CrToastSpawner />

      <Routes>
        <Route path="/" element={<PageStart />} />
        <Route path="/main" element={<PageMain />}>
          <Route index element={<ContentMain />} />
          <Route
            path="/main/audio"
            element={<CrProgressBar joinNumber="1" />}
          />
        </Route>
      </Routes>
    </HeroUIProvider>
  );
}

export default App;
