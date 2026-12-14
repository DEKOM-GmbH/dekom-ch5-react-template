import { Button } from "@heroui/react";
import { FireIcon, Link01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Outlet, useLocation } from "react-router";
import NavbarBottom from "../components/NavbarBottom";
import NavbarTop from "../components/NavbarTop";
import { sendJoin } from "../core/joins";
import { JoinOverlay, SerialJoinToasts } from "../core/overlays";
import { showcaseSidebar } from "./showcaseRoutes";
import { showcaseJoinMap } from "./showcaseJoins";

/**
 * Gallery shell: the normal top bar and bottom navigation, plus a sidebar with
 * every gallery page. The sidebar asks the processor for a page like any tab.
 */
export default function ShowcaseLayout() {
  const { pathname } = useLocation();
  const { overlays } = showcaseJoinMap;

  return (
    <div className="flex h-screen w-screen flex-col bg-stone-100">
      <NavbarTop />
      <div className="flex min-h-0 flex-1">
        <nav className="flex w-52 shrink-0 flex-col gap-1 overflow-y-auto border-r border-stone-200 bg-white p-3">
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

      {/* Gallery examples of processor-driven overlays */}
      <JoinOverlay
        join={overlays.fireAlarm}
        tone="danger"
        icon={FireIcon}
        title="Feueralarm"
        hint="Bitte verlassen Sie das Gebäude über die gekennzeichneten Fluchtwege."
      />
      <JoinOverlay
        join={overlays.roomCombined}
        icon={Link01Icon}
        title="Raum ist kombiniert"
        hint="Dieser Raum wird gerade von Raum A aus gesteuert. Bitte das Panel dort verwenden."
      />
      <SerialJoinToasts join={overlays.message} title="Hinweis vom System" />
    </div>
  );
}
