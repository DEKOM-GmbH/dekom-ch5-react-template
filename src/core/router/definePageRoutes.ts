import type { ComponentType } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import type { DigitalJoin } from "../joins";

/**
 * One page of the panel. The processor shows it by setting the analog page join
 * (system.currentPage) to `pageNumber`. The panel never navigates on its own.
 */
export interface PageRoute<TLayout extends string = string> {
  /** Value of the analog page join, e.g. 10 start, 15 loading, 100 first main page */
  pageNumber: number;
  /** Internal path for React Router (never visible on a panel) */
  path: string;
  /** Which layout wraps the page, e.g. "start" (full screen) or "main" (top bar + navigation) */
  layout: TLayout;
  page: ComponentType;
  /** Shown in the bottom navigation when set */
  navigation?: {
    label: string;
    /** Pulsed when the tab is touched; the processor answers with the page join */
    requestJoin: DigitalJoin;
    /** A Hugeicons icon, e.g. VolumeHighIcon from @hugeicons/core-free-icons */
    icon?: IconSvgElement;
  };
}

/**
 * Identity helper that checks the route table once at startup:
 * duplicate page numbers or paths are logged, not silently shadowed.
 */
export function definePageRoutes<TLayout extends string>(
  routes: PageRoute<TLayout>[],
): PageRoute<TLayout>[] {
  const problems = findRouteProblems(routes);
  if (problems.length > 0) {
    console.error(
      `[Router] src/routes.ts has problems:\n - ${problems.join("\n - ")}`,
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

/** The route for a page join value, or undefined for an unknown number (e.g. 0 before the processor answers) */
export function findRouteForPage<TRoute extends PageRoute>(
  routes: TRoute[],
  pageNumber: number,
): TRoute | undefined {
  return routes.find((route) => route.pageNumber === pageNumber);
}
