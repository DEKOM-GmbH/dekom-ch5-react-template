// npm run compile: runs all the steps that must pass before a .ch5z goes to a customer.
//
//   1. npm run check   (prettier, eslint, tsc, tests)
//   2. npm run smoke   (opens each page one time in the emulator. If no Playwright
//                       browser is installed, the script shows a warning and skips this step.)
//   3. version bump    patch is the default. Use --minor, --major or --no-bump to change it.
//   4. npm run build   (the build contains the version. The admin page shows it.)
//   5. npm run archive and the join list in archive/
//
// If the build fails, the script puts the old version back.
// Thus, package.json changes only when there is a real archive.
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

if (run("npm", ["run", "check"]) !== 0)
  stop("The checks failed. The script did not build.");

const smokeExitCode = run("node", ["scripts/smoke-test.mjs"]);
if (smokeExitCode === 1)
  stop("The smoke test failed. The script did not build.");
if (smokeExitCode === 2) {
  console.warn(
    "\n⚠ The script skipped the smoke test because no browser is installed. Run `npx playwright install chromium` one time.",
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
  if (bumpExitCode !== 0) stop("The version bump failed.");
}

if (run("npm", ["run", "build"]) !== 0) {
  for (const [file, content] of savedPackageFiles) writeFileSync(file, content);
  stop(`The build failed. The version stays at ${previousVersion}.`);
}
if (run("npm", ["run", "archive"]) !== 0) stop("The archive step failed.");
if (run("node", ["scripts/export-joins.mjs"]) !== 0) {
  stop("The join list step failed.");
}

const { name } = JSON.parse(readFileSync("package.json", "utf8"));
console.log(
  `\n✔ archive/${name}.ch5z, version ${readVersion()}${bumpType ? ` (before: ${previousVersion})` : ""}` +
    "\n  Commit archive/ and package.json together. Then run: npm run deploy -- <device>",
);
