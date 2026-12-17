// Stops the build with an error if the build folder does not contain a file that the panel needs to start.
// This script runs after `vite build`. Thus, it finds a bad static copy before `npm run archive`.
// Usage: node scripts/check-build.mjs [folder]. The default folder is dist.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const distFolder = process.argv[2] ?? "dist";
const requiredFiles = ["index.html", "index.js", "cr-com-lib.js"];

const distFiles = existsSync(distFolder) ? readdirSync(distFolder) : [];
const missingFiles = requiredFiles.filter((file) => !distFiles.includes(file));

if (!distFiles.some((file) => file.endsWith(".worker.js"))) {
  missingFiles.push("*.worker.js (WebXPanel worker)");
}

if (missingFiles.length > 0) {
  console.error(
    `\n✖ The build check failed. These files are not in ${join(distFolder, "/")}:`,
  );
  for (const file of missingFiles) console.error(`  - ${file}`);
  console.error("  Examine the viteStaticCopy targets in vite.config.ts.\n");
  process.exit(1);
}

console.log(
  `✔ The build check passed. ${requiredFiles.join(", ")} and the WebXPanel worker are in ${join(distFolder, "/")}.`,
);
