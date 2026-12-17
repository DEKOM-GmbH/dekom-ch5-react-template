import type { ComponentType } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import type { DigitalJoin } from "../joins";

/**
 * One page of the panel. To show it, the processor sets the analog page join
 * (system.currentPage) to `pageNumber`. The panel does not navigate without the processor.
 */
export interface PageRoute<TLayout extends string = string> {
  /** The value of the analog page join, for example 10 start, 15 loading, 100 first main page */
  pageNumber: number;
  /** Internal path for React Router (not visible on a panel) */
  path: string;
  /** The layout around the page, for example "start" (full screen) or "main" (top bar + navigation) */
  layout: TLayout;
  page: ComponentType;
  /**
   * The bottom navigation of the page. The navigation shows only the
   * tabs of the section of the current page, for example the admin tabs on admin pages.
   * Default: "main".
   */
  section?: string;
  /** If set, the bottom navigation shows this tab */
  navigation?: {
    label: string;
    /** The panel pulses this join when you touch the tab. The processor answers with the page join. */
    requestJoin: DigitalJoin;
    /** A Hugeicons icon, for example VolumeHighIcon from @hugeicons/core-free-icons */
    icon?: IconSvgElement;
  };
}

/**
 * Identity helper. It checks the route table one time at startup.
 * It logs duplicate page numbers or paths. It does not hide them.
 */
export function definePageRoutes<TLayout extends string>(
  routes: PageRoute<TLayout>[],
): PageRoute<TLayout>[] {
  const problems = findRouteProblems(routes);
  if (problems.length > 0) {
    console.error(
      `[Router] src/routes.ts has errors:\n - ${problems.join("\n - ")}`,
    );
  }
  return routes;
}

export function findRouteProblems(routes: PageRoute[]): string[] {
  const problems: string[] = [];
  const seenPageNumbers = new Set<number>();
  const seenPaths = new Set<string>();
  for (const route of routes) {
    if (seenPageNumbers.has(route.pageNumber)) {
      problems.push(`page number ${route.pageNumber} is used twice`);
    }
    if (seenPaths.has(route.path)) {
      problems.push(`path "${route.path}" is used twice`);
    }
    if (!route.path.startsWith("/")) {
      problems.push(`path "${route.path}" must start with "/"`);
    }
    seenPageNumbers.add(route.pageNumber);
    seenPaths.add(route.path);
  }
  return problems;
}

/** The route for a page join value, or undefined for an unknown number (for example 0 before the processor answers) */
export function findRouteForPage<TRoute extends PageRoute>(
  routes: TRoute[],
  pageNumber: number,
): TRoute | undefined {
  return routes.find((route) => route.pageNumber === pageNumber);
}

/** The section of a route. "main" if not set. */
export const routeSection = (route: PageRoute | undefined) =>
  route?.section ?? "main";

/** The route at a router path, for example the current location */
export function findRouteForPath<TRoute extends PageRoute>(
  routes: TRoute[],
  path: string,
): TRoute | undefined {
  return routes.find((route) => route.path === path);
}
