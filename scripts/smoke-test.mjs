// npm run smoke: opens each page of src/routes.ts one time in the emulator, in a
// headless Chromium. The test fails if a page throws an error, stays blank or does not open.
// To do the same check manually, type `await dev.smokeTest()` in the browser console.
//
// Before the first run on a computer, run: npx playwright install chromium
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
  // Give the emulator time to set its start state before the test opens the pages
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
    console.log(
      `\nErrors that did not come from a page:\n  ${pageErrors.join("\n  ")}`,
    );
  }
  console.log(
    failedCount === 0
      ? `\n✔ The smoke test passed: ${results.length} pages.`
      : `\n✖ The smoke test failed: ${failedPages.length} of ${results.length} pages.`,
  );
} catch (error) {
  couldNotRun = true;
  console.error(`\n✖ The smoke test did not run: ${error.message}`);
  if (String(error.message).includes("Executable doesn't exist")) {
    console.error(
      "  Run this command one time: npx playwright install chromium",
    );
  }
} finally {
  await browser?.close();
  await server.close();
}
// Exit codes: 0 = passed, 1 = failed, 2 = did not run (for example, no browser is installed)
process.exit(couldNotRun ? 2 : failedCount === 0 ? 0 : 1);
