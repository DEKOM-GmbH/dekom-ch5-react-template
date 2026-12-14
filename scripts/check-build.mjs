// Fails the build when dist/ is missing a file the panel needs to start.
// Runs after `vite build`, so a broken static copy is caught before `npm run archive`.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const distFolder = "dist";
const requiredFiles = ["index.html", "index.js", "cr-com-lib.js"];

const distFiles = existsSync(distFolder) ? readdirSync(distFolder) : [];
const missingFiles = requiredFiles.filter((file) => !distFiles.includes(file));

if (!distFiles.some((file) => file.endsWith(".worker.js"))) {
  missingFiles.push("*.worker.js (WebXPanel worker)");
}

if (missingFiles.length > 0) {
  console.error(`\n✖ Build check failed. Missing in ${join(distFolder, "/")}:`);
  for (const file of missingFiles) console.error(`  - ${file}`);
  console.error("  Check the viteStaticCopy targets in vite.config.ts.\n");
  process.exit(1);
}

console.log(
  `✔ Build check passed: ${requiredFiles.join(", ")} and the WebXPanel worker are in dist/.`,
);
