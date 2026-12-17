import { Tab, Tabs } from "@heroui/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { useLocation } from "react-router";
import { sendJoin } from "../core/joins";
import { findRouteForPath, routeSection } from "../core/router";
import { pageRoutes } from "../routes";

const firstPathSegment = (path: string) => path.split("/")[1];

/**
 * One tab for each route with `navigation` in src/routes.ts, for the section of the
 * current page (main pages show the main tabs, admin pages show the admin tabs).
 * A tab only sends a request for its page. The processor answers with the page join.
 * Thus, the highlighted tab always agrees with the page that the processor shows.
 */
export default function NavbarBottom() {
  const { pathname } = useLocation();
  const currentSection = routeSection(findRouteForPath(pageRoutes, pathname));
  const navigationRoutes = pageRoutes.filter(
    (route) => route.navigation && routeSection(route) === currentSection,
  );

  // The exact page, or else the tab of the same area (for example, a gallery page)
  const selectedPath =
    navigationRoutes.find((route) => route.path === pathname)?.path ??
    navigationRoutes.find(
      (route) => firstPathSegment(route.path) === firstPathSegment(pathname),
    )?.path ??
    "";

  return (
    <nav className="flex h-[100px] shrink-0 items-center justify-center border-t border-stone-200 bg-content1">
      <Tabs
        selectedKey={selectedPath}
        color={currentSection === "admin" ? "warning" : "primary"}
        aria-label="Navigation"
        variant="light"
        size="lg"
        classNames={{ tab: "h-16 px-5", tabList: "gap-3" }}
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
