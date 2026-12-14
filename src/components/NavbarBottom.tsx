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
const firstPathSegment = (path: string) => path.split("/")[1];

export default function NavbarBottom() {
  const { pathname } = useLocation();
  // The exact page, or else the tab of the same section (e.g. any gallery page)
  const selectedPath =
    navigationRoutes.find((route) => route.path === pathname)?.path ??
    navigationRoutes.find(
      (route) => firstPathSegment(route.path) === firstPathSegment(pathname),
    )?.path ??
    "";

  return (
    <nav className="flex h-[100px] shrink-0 items-center justify-center border-t border-stone-200 bg-white">
      <Tabs
        selectedKey={selectedPath}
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
