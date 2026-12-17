// Changes a new copy of the template into a customer project:
//   npm run new-project -- --name af12345_kunde-raum
//
// - Deletes the showcase gallery (src/showcase).
// - Removes each line with the marker `// showcase`. Removes each block between
//   `// showcase:start` and `// showcase:end` (also `{/* showcase:start */}` in JSX
//   and `<!-- showcase:start -->` in Markdown).
// - If you give --name, sets the project name in package.json (archive and deploy file names).
//
// Run this script one time, immediately after you copy the template.
// The git working tree must be clean.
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

/** Gets the template state that this project starts from: its tag if there is one, or else the branch */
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
    // This is not a git repository. There is nothing to protect.
  }
  if (gitStatus.trim()) {
    fail("The working tree has changes. Commit them first, or use --force.");
  }
}

if (newName !== undefined && !/^[a-z0-9][a-z0-9._-]*$/.test(newName)) {
  fail(
    `"${newName}" is not a valid package name. Use only lowercase letters, digits and . _ -`,
  );
}

// 1. Delete the gallery
const showcaseFolder = join(projectRoot, "src/showcase");
if (existsSync(showcaseFolder)) {
  rmSync(showcaseFolder, { recursive: true });
  console.log("✔ Deleted src/showcase");
} else {
  console.log("• src/showcase does not exist. There is nothing to delete.");
}

// 2. Remove the lines and blocks that have a showcase marker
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
      `✔ Removed ${lines.length - keptLines.length} lines from ${relative(projectRoot, path)}`,
    );
  }
}

// 3. Set the project name
if (newName) {
  const packagePath = join(projectRoot, "package.json");
  const packageText = readFileSync(packagePath, "utf8");
  const oldName = JSON.parse(packageText).name;
  writeFileSync(packagePath, packageText.split(oldName).join(newName));
  console.log(`✔ Changed the name ${oldName} → ${newName} in package.json`);
  // The archive of the template is not the first archive of this project. Delete it.
  rmSync(join(projectRoot, "archive", `${oldName}.ch5z`), { force: true });
  rmSync(join(projectRoot, "archive", "join-list.csv"), { force: true });
}

// 4. Remove this script. The project needs it only one time.
const packagePath = join(projectRoot, "package.json");
const packageJson = JSON.parse(readFileSync(packagePath, "utf8"));
delete packageJson.scripts["new-project"];
writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n");
rmSync(join(projectRoot, "scripts/new-project.mjs"));
console.log("✔ Removed the new-project script");

// 5. Format the files
execSync("npx prettier --write src README.md package.json --log-level warn", {
  cwd: projectRoot,
  stdio: "inherit",
});

// 6. Record the core version that this project starts from (npm run sync-core reads it)
writeLock(projectRoot, { source: templateRepositoryUrl, ...templateState });
console.log(
  `✔ core.lock.json: the core comes from ${templateState.ref} (${templateState.commit.slice(0, 7)})`,
);

console.log(`
Done. Do these steps next:
  1. src/config.ts    Set the project name, logo, XPanel site and dev processors, and admin PIN.
  2. src/joins.ts     Write the joins that you agreed with the processor programmer.
  3. src/routes.ts    Set the page numbers and navigation tabs.
  4. deploy.config.js Write the panel and XPanel addresses and logins.
  5. Run npm run dev:emu. Then run npm run compile and npm run deploy -- <device>.
  Later: npm run sync-core gets core fixes from the template.
`);
