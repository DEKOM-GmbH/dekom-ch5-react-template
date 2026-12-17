import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import type { AnalogJoin } from "../joins";
import { useAnalogJoin } from "../joins/useJoins";
import { findRouteForPage, type PageRoute } from "./definePageRoutes";
import { rememberShownPath } from "./shownPath";

export interface AnalogPageRouterProps {
  /** The analog page join, usually joinMap.system.currentPage (analog 1) */
  pageJoin: AnalogJoin;
  routes: PageRoute[];
}

/**
 * Follows the analog page join of the processor. The value 100 shows the route with
 * pageNumber 100. Unknown values (0 before the first update, or a number with no
 * page on the panel) keep the current page. They log a warning one time.
 */
export function AnalogPageRouter({ pageJoin, routes }: AnalogPageRouterProps) {
  const pageNumber = useAnalogJoin(pageJoin).value;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const warnedPageNumbers = useRef(new Set<number>());

  useEffect(() => {
    rememberShownPath(pathname);
  }, [pathname]);

  useEffect(() => {
    const route = findRouteForPage(routes, pageNumber);
    if (!route) {
      if (pageNumber !== 0 && !warnedPageNumbers.current.has(pageNumber)) {
        warnedPageNumbers.current.add(pageNumber);
        console.warn(
          `[Router] Page join is ${pageNumber}, but src/routes.ts has no page with that number`,
        );
      }
      return;
    }
    if (route.path !== pathname) navigate(route.path, { replace: true });
  }, [pageNumber, pathname, navigate, routes]);

  return null;
}
