// npm run smoke: opens each page of src/routes.ts one time in the emulator (development
// server), in a headless Chromium. npm run smoke:build does the same with the emulator
// build (dist-emulator/index.html) over file:///, the same way a panel opens the app.
//
// The test fails if a page throws an error, stays blank or does not open. In light and in
// dark mode, it also fails if an element has a bg- color class but no background color, or
// if a hover class (hover: or data-[hover=true]:) has no effect.
// It saves a light and a dark screenshot of each page in smoke-screenshots/.
// To do the page check manually, type `await dev.smokeTest()` in the browser console.
//
// Browser: set CHROMIUM_95_PATH to the chrome executable of Chromium 95, the reference
// panel browser. Without it, the test uses the Chromium of Playwright and shows a warning.
// Then run this command one time: npx playwright install chromium
// The page.evaluate() functions run in the browser. Thus, they use browser globals.
/* global document, getComputedStyle */
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";

const useBuild = process.argv.includes("--build");
const chromium95Path = process.env.CHROMIUM_95_PATH;
const buildIndex = resolve(import.meta.dirname, "../dist-emulator/index.html");
const screenshotFolder = resolve(import.meta.dirname, "../smoke-screenshots");
const port = 5199;
// Hover classes that the test already checked, for each mode. The same classes on more
// pages are checked one time only. This keeps the test fast.
const checkedHoverClasses = new Set();

if (useBuild && !existsSync(buildIndex)) {
  console.error(
    "✖ dist-emulator/index.html does not exist. Run: npm run build:emu",
  );
  process.exit(2);
}
if (!chromium95Path) {
  console.warn(
    "⚠ CHROMIUM_95_PATH is not set. The test uses the Chromium of Playwright, not Chromium 95.",
  );
}

let server;
let browser;
let failedCount = 1;
let couldNotRun = false;
try {
  let url = pathToFileURL(buildIndex).href;
  if (!useBuild) {
    server = await createServer({
      mode: "emulator",
      server: { port, strictPort: true },
      logLevel: "warn",
    });
    await server.listen();
    url = `http://localhost:${port}/`;
  }

  browser = await chromium.launch(
    chromium95Path
      ? { executablePath: chromium95Path, args: ["--no-sandbox"] }
      : {},
  );
  const browserMajorVersion = browser.version().split(".")[0];
  console.log(
    `Browser: Chromium ${browser.version()}, target: ${useBuild ? "build" : "dev"} (${url})`,
  );
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  await page.goto(url);
  await page.waitForFunction(() => globalThis.dev, null, { timeout: 30000 });
  // Give the emulator time to set its start state before the test opens the pages
  await page.waitForTimeout(1500);

  const results = await page.evaluate(() => globalThis.dev.smokeTest(400));

  // Style checks and screenshots: each page, in light and in dark mode
  mkdirSync(screenshotFolder, { recursive: true });
  const target = useBuild ? "build" : "dev";
  for (const result of results) {
    for (const mode of ["light", "dark"]) {
      await page.evaluate(
        ({ pageNumber, themeMode }) => {
          globalThis.dev.page(pageNumber);
          document.documentElement.classList.toggle(
            "dark",
            themeMode === "dark",
          );
          document.documentElement.classList.toggle(
            "light",
            themeMode === "light",
          );
        },
        { pageNumber: result.pageNumber, themeMode: mode },
      );
      await page.waitForTimeout(400);
      const styleErrors = [
        ...(await checkBackgrounds(page, mode)),
        ...(await checkHoverStates(page, mode)),
      ];
      if (styleErrors.length > 0) {
        result.errors.push(...styleErrors);
        result.isOk = false;
      }
      await page.screenshot({
        path: resolve(
          screenshotFolder,
          `${result.pageNumber}-${mode}-${target}-chromium${browserMajorVersion}.png`,
        ),
      });
    }
  }

  for (const result of results) {
    const mark = result.isOk ? "✔" : "✖";
    console.log(
      `${mark} ${String(result.pageNumber).padStart(5)}  ${result.path}${result.isOk ? "" : `\n      ${result.errors.join("\n      ")}`}`,
    );
  }
  const failedPages = results.filter((result) => !result.isOk);
  failedCount = failedPages.length + pageErrors.length;
  if (pageErrors.length > 0) {
    console.log(
      `\nErrors that did not come from a page:\n  ${pageErrors.join("\n  ")}`,
    );
  }
  console.log(
    failedCount === 0
      ? `\n✔ The smoke test passed: ${results.length} pages, ${checkedHoverClasses.size} hover checks. Screenshots: smoke-screenshots/`
      : `\n✖ The smoke test failed: ${failedPages.length} of ${results.length} pages.`,
  );
} catch (error) {
  couldNotRun = true;
  console.error(`\n✖ The smoke test did not run: ${error.message}`);
  if (String(error.message).includes("Executable doesn't exist")) {
    console.error(
      "  Set CHROMIUM_95_PATH, or run this command one time: npx playwright install chromium",
    );
  }
} finally {
  await browser?.close();
  await server?.close();
}
// Exit codes: 0 = passed, 1 = failed, 2 = did not run (for example, no browser is installed)
process.exit(couldNotRun ? 2 : failedCount === 0 ? 0 : 1);

/** Finds visible elements with a bg- color class but a transparent background. */
async function checkBackgrounds(page, mode) {
  const problems = await page.evaluate(() => {
    const found = [];
    for (const element of document.querySelectorAll("[class*='bg-']")) {
      const colorClasses = [...element.classList].filter(
        (name) =>
          /^bg-(?!transparent|none|clip|cover|contain|center|no-repeat|fixed|gradient|opacity)/.test(
            name,
          ) &&
          !name.includes("/") &&
          !name.includes("["),
      );
      if (colorClasses.length === 0 || element.getClientRects().length === 0)
        continue;
      const style = getComputedStyle(element);
      if (
        style.backgroundColor === "rgba(0, 0, 0, 0)" &&
        style.backgroundImage === "none"
      ) {
        found.push(colorClasses.join(" "));
      }
    }
    return found;
  });
  return [...new Set(problems)].map(
    (classes) => `${mode}: no background color for "${classes}"`,
  );
}

/**
 * Moves the pointer over each element with a hover class and compares the styles.
 * HeroUI uses data-[hover=true]: classes. React Aria sets data-hover on pointer events.
 */
async function checkHoverStates(page, mode) {
  const problems = [];
  const properties = [
    "backgroundColor",
    "color",
    "borderColor",
    "transform",
    "filter",
    "opacity",
    "boxShadow",
    "fill",
    "stroke",
  ];
  const readStyle = (element, names) => {
    const style = getComputedStyle(element);
    return names.map((name) => style[name]).join("|");
  };
  const handles = await page.$$("[class*='hover']");
  for (const handle of handles.slice(0, 40)) {
    const isCandidate = await handle.evaluate((element) => {
      const hasHoverClass = [...element.classList].some(
        (name) =>
          /(^|:)hover:|hover=true\]:/.test(name) && !name.startsWith("group-"),
      );
      const isDisabled =
        element.closest(
          "[disabled], [data-disabled='true'], [aria-disabled='true']",
        ) !== null;
      return hasHoverClass && !isDisabled;
    });
    if (!isCandidate || !(await handle.isVisible())) continue;
    const classKey = `${mode} ${await handle.getAttribute("class")}`;
    if (checkedHoverClasses.has(classKey)) continue;
    checkedHoverClasses.add(classKey);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(150);
    const before = await handle.evaluate(readStyle, properties);
    await handle.hover({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
    const after = await handle.evaluate(readStyle, properties);
    if (before === after) {
      const classes = await handle.evaluate((element) =>
        [...element.classList]
          .filter((name) => /(^|:)hover:|hover=true\]:/.test(name))
          .join(" "),
      );
      problems.push(`${mode}: hover has no effect for "${classes}"`);
    }
  }
  await page.mouse.move(0, 0);
  return problems;
}
