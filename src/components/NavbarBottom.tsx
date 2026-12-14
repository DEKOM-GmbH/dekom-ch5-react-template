import { Tab, Tabs } from "@heroui/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { useLocation } from "react-router";
import { sendJoin } from "../core/joins";
import { pageRoutes } from "../routes";

const navigationRoutes = pageRoutes.filter((route) => route.navigation);

/**
 * One tab per route with `navigation` in src/routes.ts.
 * A tab only asks for its page; the processor answers with the page join,
 * so the highlighted tab always shows the page the processor really shows.
 */
export default function NavbarBottom() {
  const { pathname } = useLocation();

  return (
    <nav className="flex h-[100px] shrink-0 items-center justify-center border-t border-stone-200 bg-white">
      <Tabs
        selectedKey={pathname}
        color="primary"
        aria-label="Navigation"
        variant="light"
        size="lg"
        classNames={{ tab: "h-16 px-6", tabList: "gap-4" }}
      >
        {navigationRoutes.map(({ path, navigation }) => (
          <Tab
            key={path}
            onClick={() => sendJoin.pulse(navigation!.requestJoin)}
            title={
              <div className="flex items-center gap-2 text-lg">
                {navigation!.icon && (
                  <HugeiconsIcon icon={navigation!.icon} size={26} />
                )}
                {navigation!.label}
              </div>
            }
          />
        ))}
      </Tabs>
    </nav>
  );
}
