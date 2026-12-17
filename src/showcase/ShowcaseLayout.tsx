import { Button } from "@heroui/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Outlet, useLocation } from "react-router";
import NavbarBottom from "../components/NavbarBottom";
import NavbarTop from "../components/NavbarTop";
import { sendJoin } from "../core/joins";
import { showcaseSidebar } from "./showcaseRoutes";

/**
 * Gallery frame: the normal top bar and bottom navigation, and a sidebar with
 * all gallery pages. The sidebar sends a page request to the processor, the same as a tab.
 */
export default function ShowcaseLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flex h-screen w-screen flex-col bg-stone-100">
      <NavbarTop />
      <div className="flex min-h-0 flex-1">
        <nav className="flex w-52 shrink-0 flex-col gap-1 overflow-y-auto border-r border-stone-200 bg-content1 p-3">
          <span className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
            Galerie
          </span>
          {showcaseSidebar.map((entry) => {
            const isCurrent = entry.path === pathname;
            return (
              <Button
                key={entry.path}
                variant={isCurrent ? "flat" : "light"}
                color={isCurrent ? "primary" : "default"}
                className="justify-start"
                startContent={<HugeiconsIcon icon={entry.icon} size={22} />}
                onPress={() => sendJoin.pulse(entry.requestJoin)}
              >
                {entry.label}
              </Button>
            );
          })}
        </nav>
        <div className="min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>
      <NavbarBottom />
    </div>
  );
}
