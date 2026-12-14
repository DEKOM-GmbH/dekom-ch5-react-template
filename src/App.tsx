import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { Route, Routes, useHref, useNavigate } from "react-router";
import "./assets/css/App.css";
import { DevelopmentBadge } from "./core/dev/DevelopmentBadge";
import { SystemStatusOverlay } from "./core/overlays";
import { AnalogPageRouter } from "./core/router";
import { ConnectionToasts } from "./core/xpanel";
import { joinMap } from "./joins";
import MainLayout from "./layouts/MainLayout";
import StartLayout from "./layouts/StartLayout";
import { pageRoutes } from "./routes";
import ShowcaseLayout from "./showcase/ShowcaseLayout"; // showcase
import ShowcaseOverlays from "./showcase/ShowcaseOverlays"; // showcase

const layouts = {
  start: StartLayout,
  main: MainLayout,
  showcase: ShowcaseLayout, // showcase
};

export default function App() {
  const navigate = useNavigate();

  return (
    <HeroUIProvider navigate={navigate} useHref={useHref} disableAnimation>
      <ToastProvider placement="top-center" />
      <ConnectionToasts />
      <AnalogPageRouter
        pageJoin={joinMap.system.currentPage}
        routes={pageRoutes}
      />

      <Routes>
        {Object.entries(layouts).map(([layoutName, Layout]) => (
          <Route key={layoutName} element={<Layout />}>
            {pageRoutes
              .filter((route) => route.layout === layoutName)
              .map(({ path, page: Page }) => (
                <Route key={path} path={path} element={<Page />} />
              ))}
          </Route>
        ))}
      </Routes>

      {/* showcase:start */}
      <ShowcaseOverlays />
      {/* showcase:end */}
      <SystemStatusOverlay joins={joinMap.system} />
      {import.meta.env.DEV && <DevelopmentBadge />}
    </HeroUIProvider>
  );
}
