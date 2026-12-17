// window.dev: helpers for the browser console (or eruda on a panel).
// All modes have it, but production builds do not. See main.tsx.
//
//   dev.help()                      shows the list of commands
//   dev.joins()                     shows all joins that the UI uses now, with their values
//   dev.pages()                     shows all page numbers from src/routes.ts
//   dev.page(100)                   shows page 100, as if the processor set the page join
//   dev.press(21)                   pulses digital 21 to the processor (or the emulator)
//   dev.send("analog", 31, 30000)   sends a value to the processor
//   dev.feedback("digital", 121, true)  simulates feedback only on the panel, without the processor
//   await dev.smokeTest()           opens each page one time and reports errors

import {
  analogJoin,
  digitalJoin,
  listKnownJoins,
  sendJoin,
  serialJoin,
  type AnalogJoin,
  type Join,
} from "../joins";
import { readShownPath, type PageRoute } from "../router";

type JoinKind = Join["kind"];

const makeJoin = (kind: JoinKind, numberOrName: number | string): Join =>
  kind === "digital"
    ? digitalJoin(numberOrName)
    : kind === "analog"
      ? analogJoin(numberOrName)
      : serialJoin(numberOrName);

/**
 * Feedback as if it came from the processor. It goes into the state signal of
 * CrComLib. Thus, the join store and all components see it as a real update.
 */
export function fakeFeedback(join: Join, value: boolean | number | string) {
  const { Ch5Signal, Ch5SignalFactory } = window.CrComLib;
  const factory = Ch5SignalFactory.getInstance();
  const signalName = Ch5Signal.getSubscriptionSignalName(join.name);
  if (join.kind === "digital") {
    factory.getBooleanSignal(signalName, true)?.publish(Boolean(value));
  } else if (join.kind === "analog") {
    factory.getNumberSignal(signalName, true)?.publish(Number(value));
  } else {
    factory.getStringSignal(signalName, true)?.publish(String(value));
  }
}

export interface SmokeTestResult {
  pageNumber: number;
  path: string;
  shownPath: string;
  errors: string[];
  isOk: boolean;
}

const wait = (milliseconds: number) =>
  new Promise((resolve) => window.setTimeout(resolve, milliseconds));

/**
 * Shows each page from src/routes.ts one time, through the page join.
 * Collects these errors: a page that throws an error, a blank screen, or a
 * page that the router does not open.
 */
async function runSmokeTest(
  routes: PageRoute[],
  pageJoin: AnalogJoin,
  millisecondsPerPage: number,
): Promise<SmokeTestResult[]> {
  const results: SmokeTestResult[] = [];
  let currentErrors: string[] = [];
  const rememberError = (message: string) => currentErrors.push(message);

  const originalConsoleError = console.error;
  console.error = (...parts: unknown[]) => {
    rememberError(parts.map(String).join(" "));
    originalConsoleError(...parts);
  };
  const onWindowError = (event: ErrorEvent) => rememberError(event.message);
  const onRejection = (event: PromiseRejectionEvent) =>
    rememberError(String(event.reason));
  window.addEventListener("error", onWindowError);
  window.addEventListener("unhandledrejection", onRejection);

  const startPageNumber = window.CrComLib.getState("number", pageJoin.name);

  try {
    for (const route of [...routes].sort(
      (first, second) => first.pageNumber - second.pageNumber,
    )) {
      currentErrors = [];
      fakeFeedback(pageJoin, route.pageNumber);
      await wait(millisecondsPerPage);
      const shownPath = readShownPath();
      const root = document.getElementById("root");
      if (!root || root.innerText.trim() === "") {
        rememberError("Blank screen");
      }
      if (shownPath !== route.path) {
        rememberError(`The router shows ${shownPath || "no page"}`);
      }
      results.push({
        pageNumber: route.pageNumber,
        path: route.path,
        shownPath,
        errors: currentErrors,
        isOk: currentErrors.length === 0,
      });
    }
  } finally {
    console.error = originalConsoleError;
    window.removeEventListener("error", onWindowError);
    window.removeEventListener("unhandledrejection", onRejection);
    if (typeof startPageNumber === "number") {
      fakeFeedback(pageJoin, startPageNumber);
    }
  }

  const failed = results.filter((result) => !result.isOk);
  console.table(
    results.map(({ pageNumber, path, isOk, errors }) => ({
      pageNumber,
      path,
      isOk,
      errors: errors.join(" | "),
    })),
  );
  console.info(
    failed.length === 0
      ? `[Smoke test] All ${results.length} pages opened without errors.`
      : `[Smoke test] ${failed.length} of ${results.length} pages failed.`,
  );
  return results;
}

export interface DevConsoleOptions {
  routes: PageRoute[];
  pageJoin: AnalogJoin;
  version: string;
}

function createDevConsole({ routes, pageJoin, version }: DevConsoleOptions) {
  return {
    version,
    help: () =>
      console.info(
        [
          "dev.joins()                         shows the joins in use and their values",
          "dev.pages()                         shows the page numbers from src/routes.ts",
          "dev.page(100)                       shows a page (simulates the page join)",
          "dev.press(21)                       pulses a digital join to the processor",
          'dev.send("analog", 31, 30000)       sends a value to the processor',
          'dev.feedback("digital", 121, true)  simulates feedback only on this panel',
          "await dev.smokeTest()               opens each page and reports errors",
        ].join("\n"),
      ),
    joins: () => {
      const knownJoins = listKnownJoins();
      console.table(knownJoins);
      return knownJoins;
    },
    pages: () => {
      const pages = routes.map(({ pageNumber, path, section }) => ({
        pageNumber,
        path,
        section: section ?? "main",
      }));
      console.table(pages);
      return pages;
    },
    page: (pageNumber: number) => fakeFeedback(pageJoin, pageNumber),
    press: (joinNumber: number | string) =>
      sendJoin.pulse(digitalJoin(joinNumber)),
    send: (
      kind: JoinKind,
      joinNumber: number | string,
      value: boolean | number | string,
    ) => sendJoin.set(makeJoin(kind, joinNumber), value as never),
    feedback: (
      kind: JoinKind,
      joinNumber: number | string,
      value: boolean | number | string,
    ) => fakeFeedback(makeJoin(kind, joinNumber), value),
    smokeTest: (millisecondsPerPage = 400) =>
      runSmokeTest(routes, pageJoin, millisecondsPerPage),
  };
}

export type DevConsole = ReturnType<typeof createDevConsole>;

declare global {
  interface Window {
    dev?: DevConsole;
  }
}

/** Puts the helpers on window.dev */
export function installDevConsole(options: DevConsoleOptions) {
  window.dev = createDevConsole(options);
  console.info(
    `[Dev] Version ${options.version}. Type dev.help() in the console.`,
  );
}
