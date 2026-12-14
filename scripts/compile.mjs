// npm run compile: everything that has to pass before a .ch5z goes to a customer.
//
//   1. npm run check   (prettier, eslint, tsc, tests)
//   2. npm run smoke   (every page once in the emulator; skipped with a warning
//                       when no Playwright browser is installed)
//   3. version bump    patch by default; --minor, --major or --no-bump
//   4. npm run build   (the version is baked into the build and shown on the admin page)
//   5. npm run archive and the join list in archive/
//
// A failed build puts the old version back, so package.json only moves with a real archive.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const options = process.argv.slice(2);
const bumpType = options.includes("--no-bump")
  ? undefined
  : options.includes("--major")
    ? "major"
    : options.includes("--minor")
      ? "minor"
      : "patch";

function run(command, args) {
  console.log(`\n▶ ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return result.status ?? 1;
}

function stop(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

const readVersion = () =>
  JSON.parse(readFileSync("package.json", "utf8")).version;

if (run("npm", ["run", "check"]) !== 0) stop("Checks failed, nothing built.");

const smokeExitCode = run("node", ["scripts/smoke-test.mjs"]);
if (smokeExitCode === 1) stop("Smoke test failed, nothing built.");
if (smokeExitCode === 2) {
  console.warn(
    "\n⚠ Smoke test skipped (no browser). Run `npx playwright install chromium` once.",
  );
}

const packageFiles = ["package.json", "package-lock.json"];
const savedPackageFiles = packageFiles.map((file) => [
  file,
  readFileSync(file, "utf8"),
]);
const previousVersion = readVersion();
if (bumpType) {
  const bumpExitCode = run("npm", [
    "version",
    bumpType,
    "--no-git-tag-version",
  ]);
  if (bumpExitCode !== 0) stop("Version bump failed.");
}

if (run("npm", ["run", "build"]) !== 0) {
  for (const [file, content] of savedPackageFiles) writeFileSync(file, content);
  stop(`Build failed, version stays ${previousVersion}.`);
}
if (run("npm", ["run", "archive"]) !== 0) stop("Archive failed.");
if (run("node", ["scripts/export-joins.mjs"]) !== 0) {
  stop("Join list failed.");
}

const { name } = JSON.parse(readFileSync("package.json", "utf8"));
console.log(
  `\n✔ archive/${name}.ch5z, version ${readVersion()}${bumpType ? ` (was ${previousVersion})` : ""}` +
    "\n  Commit archive/ and package.json together, then: npm run deploy -- <device>",
);
