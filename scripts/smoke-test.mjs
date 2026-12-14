// npm run smoke: opens every page of src/routes.ts once in the emulator, in a
// headless Chromium, and fails when a page throws, stays blank or isn't reached.
// The same check runs by hand in the browser console with `await dev.smokeTest()`.
//
// First time on a machine: npx playwright install chromium
import { chromium } from "playwright";
import { createServer } from "vite";

const port = 5199;
const server = await createServer({
  mode: "emulator",
  server: { port, strictPort: true },
  logLevel: "warn",
});
await server.listen();

let browser;
let failedCount = 1;
let couldNotRun = false;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  await page.goto(`http://localhost:${port}/`);
  await page.waitForFunction(() => globalThis.dev, null, { timeout: 30000 });
  // Let the emulator set its start state before the walk
  await page.waitForTimeout(1500);

  const results = await page.evaluate(() => globalThis.dev.smokeTest(400));
  for (const result of results) {
    const mark = result.isOk ? "✔" : "✖";
    console.log(
      `${mark} ${String(result.pageNumber).padStart(5)}  ${result.path}${result.isOk ? "" : `\n      ${result.errors.join("\n      ")}`}`,
    );
  }
  const failedPages = results.filter((result) => !result.isOk);
  failedCount = failedPages.length + pageErrors.length;
  if (pageErrors.length > 0) {
    console.log(`\nErrors outside the walk:\n  ${pageErrors.join("\n  ")}`);
  }
  console.log(
    failedCount === 0
      ? `\n✔ Smoke test passed: ${results.length} pages.`
      : `\n✖ Smoke test failed: ${failedPages.length} of ${results.length} pages.`,
  );
} catch (error) {
  couldNotRun = true;
  console.error(`\n✖ Smoke test could not run: ${error.message}`);
  if (String(error.message).includes("Executable doesn't exist")) {
    console.error("  Run once: npx playwright install chromium");
  }
} finally {
  await browser?.close();
  await server.close();
}
// 0 passed, 1 failed, 2 could not run (e.g. no browser installed)
process.exit(couldNotRun ? 2 : failedCount === 0 ? 0 : 1);
