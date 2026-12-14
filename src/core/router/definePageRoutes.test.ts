import { describe, expect, it } from "vitest";
import { digitalJoin } from "../joins";
import {
  findRouteForPage,
  findRouteProblems,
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
