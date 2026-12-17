// Turns a fresh copy of the template into a customer project:
//   npm run new-project -- --name af12345_kunde-raum
//
// - deletes the showcase gallery (src/showcase)
// - removes every line marked `// showcase` and every block between
//   `// showcase:start` and `// showcase:end` (also `{/* showcase:start */}` in JSX
//   and `<!-- showcase:start -->` in Markdown)
// - optionally sets the project name in package.json (archive and deploy file names)
//
// Run it once, right after copying the template, on a clean git working tree.
import { execSync } from "node:child_process";
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { templateRepositoryUrl, writeLock } from "./coreFiles.mjs";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));

/** Which template state this project starts from: its tag if there is one, else the branch */
function describeTemplateState() {
  const run = (command) =>
    execSync(command, { cwd: projectRoot, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  try {
    const commit = run("git rev-parse HEAD");
    let ref;
    try {
      ref = run("git describe --tags --exact-match --match core-v*");
    } catch {
      ref = run("git rev-parse --abbrev-ref HEAD");
    }
    return { ref, commit };
  } catch {
    return { ref: "unknown", commit: "unknown" };
  }
}
const templateState = describeTemplateState();
const commandLine = process.argv.slice(2);
const nameIndex = commandLine.indexOf("--name");
const newName = nameIndex >= 0 ? commandLine[nameIndex + 1] : undefined;
const isForced = commandLine.includes("--force");

function fail(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

if (!isForced) {
  let gitStatus = "";
  try {
    gitStatus = execSync("git status --porcelain", {
      cwd: projectRoot,
    }).toString();
  } catch {
    // not a git repository: nothing to protect
  }
  if (gitStatus.trim()) {
    fail(
      "The working tree has changes. Commit them first, or run with --force.",
    );
  }
}

if (newName !== undefined && !/^[a-z0-9][a-z0-9._-]*$/.test(newName)) {
  fail(`"${newName}" is not a valid package name (lowercase, digits, . _ -).`);
}

// 1. Delete the gallery
const showcaseFolder = join(projectRoot, "src/showcase");
if (existsSync(showcaseFolder)) {
  rmSync(showcaseFolder, { recursive: true });
  console.log("✔ Deleted src/showcase");
} else {
  console.log("• src/showcase is already gone");
}

// 2. Remove marked lines and blocks
const markedFileTypes = /\.(ts|tsx|js|mjs|md)$/;
const blockStart = /(\/\/|<!--|\/\*)\s*showcase:start/;
const blockEnd = /(\/\/|<!--|\/\*)\s*showcase:end/;
const markedLine = /(\/\/\s*showcase|<!--\s*showcase\s*-->)\s*$/;

function* walk(folder) {
  for (const entry of readdirSync(folder)) {
    if (["node_modules", "dist", "archive", ".git"].includes(entry)) continue;
    const path = join(folder, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (markedFileTypes.test(entry)) yield path;
  }
}

for (const path of walk(projectRoot)) {
  if (path.endsWith("new-project.mjs")) continue;
  const lines = readFileSync(path, "utf8").split("\n");
  const keptLines = [];
  let isInsideBlock = false;
  for (const line of lines) {
    if (blockStart.test(line)) {
      isInsideBlock = true;
      continue;
    }
    if (blockEnd.test(line)) {
      isInsideBlock = false;
      continue;
    }
    if (isInsideBlock || markedLine.test(line)) continue;
    keptLines.push(line);
  }
  if (keptLines.length !== lines.length) {
    writeFileSync(path, keptLines.join("\n"));
    console.log(
      `✔ Cleaned ${relative(projectRoot, path)} (${lines.length - keptLines.length} lines)`,
    );
  }
}

// 3. Project name
if (newName) {
  const packagePath = join(projectRoot, "package.json");
  const packageText = readFileSync(packagePath, "utf8");
  const oldName = JSON.parse(packageText).name;
  writeFileSync(packagePath, packageText.split(oldName).join(newName));
  console.log(`✔ Renamed ${oldName} → ${newName} in package.json`);
  // The template's own build is not this project's first archive
  rmSync(join(projectRoot, "archive", `${oldName}.ch5z`), { force: true });
  rmSync(join(projectRoot, "archive", "join-list.csv"), { force: true });
}

// 4. The script is only needed once
const packagePath = join(projectRoot, "package.json");
const packageJson = JSON.parse(readFileSync(packagePath, "utf8"));
delete packageJson.scripts["new-project"];
writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n");
rmSync(join(projectRoot, "scripts/new-project.mjs"));
console.log("✔ Removed the new-project script itself");

// 5. Tidy up formatting
execSync("npx prettier --write src README.md package.json --log-level warn", {
  cwd: projectRoot,
  stdio: "inherit",
});

// 6. Remember which core this project starts from (npm run sync-core reads it)
writeLock(projectRoot, { source: templateRepositoryUrl, ...templateState });
console.log(
  `✔ core.lock.json: core from ${templateState.ref} (${templateState.commit.slice(0, 7)})`,
);

console.log(`
Done. Next steps:
  1. src/config.ts   project name, logo, XPanel site + dev processors, admin PIN
  2. src/joins.ts    the joins agreed with the processor programmer
  3. src/routes.ts   page numbers and navigation tabs
  4. deploy.config.js panel and XPanel addresses and logins
  5. npm run dev:emu, then npm run compile and npm run deploy -- <device>
  Later: npm run sync-core pulls core fixes from the template.
`);
