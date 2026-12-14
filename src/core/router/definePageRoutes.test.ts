import { describe, expect, it } from "vitest";
import { digitalJoin } from "../joins";
import {
  findRouteForPage,
  findRouteForPath,
  findRouteProblems,
  routeSection,
  type PageRoute,
} from "./definePageRoutes";

const EmptyPage = () => null;

const routes: PageRoute[] = [
  { pageNumber: 10, path: "/", layout: "start", page: EmptyPage },
  { pageNumber: 15, path: "/loading", layout: "start", page: EmptyPage },
  {
    pageNumber: 100,
    path: "/main/presentation",
    layout: "main",
    page: EmptyPage,
    navigation: { label: "Präsentation", requestJoin: digitalJoin(21) },
  },
];

describe("page routes", () => {
  it("finds the route for a page join value", () => {
    expect(findRouteForPage(routes, 15)?.path).toBe("/loading");
    expect(findRouteForPage(routes, 100)?.path).toBe("/main/presentation");
  });

  it("finds nothing for 0 or an unknown page number", () => {
    expect(findRouteForPage(routes, 0)).toBeUndefined();
    expect(findRouteForPage(routes, 4711)).toBeUndefined();
  });

  it("accepts a clean route table", () => {
    expect(findRouteProblems(routes)).toEqual([]);
  });

  it("reports duplicate page numbers and paths", () => {
    expect(
      findRouteProblems([
        ...routes,
        { pageNumber: 10, path: "/loading", layout: "start", page: EmptyPage },
      ]),
    ).toEqual([
      "page number 10 is used twice",
      'path "/loading" is used twice',
    ]);
  });

  it("reports paths without a leading slash", () => {
    expect(
      findRouteProblems([
        { pageNumber: 1, path: "start", layout: "start", page: EmptyPage },
      ]),
    ).toEqual(['path "start" must start with "/"']);
  });
});

describe("route sections", () => {
  const adminRoute: PageRoute = {
    pageNumber: 1000,
    path: "/admin",
    layout: "main",
    section: "admin",
    page: EmptyPage,
  };

  it("defaults to the main section", () => {
    expect(routeSection(findRouteForPath(routes, "/loading"))).toBe("main");
    expect(routeSection(undefined)).toBe("main");
  });

  it("finds the section of the current path", () => {
    expect(
      routeSection(findRouteForPath([...routes, adminRoute], "/admin")),
    ).toBe("admin");
  });
});
