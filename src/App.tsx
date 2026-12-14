import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { Route, Routes, useHref, useNavigate } from "react-router";
import "./assets/css/App.css";
import CrPageRouter from "./components/CrPageRouter";
import { DevelopmentBadge } from "./core/dev/DevelopmentBadge";
import { SystemStatusOverlay } from "./core/overlays";
import { ConnectionToasts } from "./core/xpanel";
import { joinMap } from "./joins";
import ContentAudio from "./pages/ContentAudio";
import ContentMain from "./pages/ContentMain";
import PageMain from "./pages/PageMain";
import PageStart from "./pages/PageStart";

export default function App() {
  const navigate = useNavigate();

  return (
    <HeroUIProvider navigate={navigate} useHref={useHref} disableAnimation>
      <ToastProvider placement="top-center" />
      <ConnectionToasts />
      <CrPageRouter />

      <Routes>
        <Route path="/" element={<PageStart />} />
        <Route path="/main" element={<PageMain />}>
          <Route index element={<ContentMain />} />
          <Route path="/main/audio" element={<ContentAudio />} />
        </Route>
      </Routes>

      <SystemStatusOverlay joins={joinMap.system} />
      {import.meta.env.DEV && <DevelopmentBadge />}
    </HeroUIProvider>
  );
}
