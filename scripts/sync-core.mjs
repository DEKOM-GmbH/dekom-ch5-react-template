// npm run sync-core: brings src/core and the shared scripts of a project up to
// date with the template. Project files (config, joins, routes, strings,
// pages, emulator scenario) are never touched.
//
//   npm run sync-core                       latest core-v* tag of the template on GitHub
//   npm run sync-core -- --ref claude/main  any branch, tag or commit
//   npm run sync-core -- --from ../dekom-ch5-react-template   a local template folder
//   npm run sync-core -- --check            only report: behind? edited locally?
//   npm run sync-core -- --force            replace core even if it was edited here
//   npm run sync-core -- --keep-dependencies   leave package.json versions alone
//
// core.lock.json remembers the template commit and a hash of every shared file,
// so an edit to core inside a project is found before the next sync wipes it.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  findDrift,
  lockFileName,
  readLock,
  sharedFiles,
  sharedFolders,
  sharedPackageScripts,
  templateRepositoryUrl,
  writeLock,
} from "./coreFiles.mjs";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const commandLine = process.argv.slice(2);
const optionValue = (name) => {
  const index = commandLine.indexOf(name);
  return index >= 0 ? commandLine[index + 1] : undefined;
};
const isCheckOnly = commandLine.includes("--check");
const isForced = commandLine.includes("--force");
const keepsDependencies = commandLine.includes("--keep-dependencies");
const requestedRef = optionValue("--ref");
const localTemplate = optionValue("--from");

function stop(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

function git(args, options = {}) {
  const result = spawnSync("git", args, { encoding: "utf8", ...options });
  if (result.status !== 0) {
    throw new Error(
      `git ${args.join(" ")} failed:\n${result.stderr || result.stdout}`,
    );
  }
  return result.stdout.trim();
}

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

// ---- 1. Where the project stands ----

const lock = readLock(projectRoot);
const projectPackage = readJson(join(projectRoot, "package.json"));
if (!lock && projectPackage.name === "dekom-ch5-react-template") {
  stop("This is the template itself; sync-core runs in projects made from it.");
}
const source = lock?.source ?? templateRepositoryUrl;

const drift = lock ? findDrift(projectRoot, lock) : undefined;
if (drift?.hasDrift) {
  console.log(`\nCore was changed inside this project since the last sync:`);
  for (const file of drift.edited) console.log(`  edited   ${file}`);
  for (const file of drift.deleted) console.log(`  deleted  ${file}`);
  for (const file of drift.added) console.log(`  added    ${file}`);
  console.log(
    "\nMove fixes into the template first, so every project gets them.",
  );
}

// ---- 2. The template to sync from ----

let templateRoot;
let temporaryFolder;
let targetRef;
let targetCommit;

function latestCoreTag() {
  const tags = git(["ls-remote", "--tags", "--refs", source, "core-v*"])
    .split("\n")
    .filter(Boolean)
    .map((line) => line.split("refs/tags/")[1]);
  const versionOf = (tag) => tag.replace("core-v", "").split(".").map(Number);
  tags.sort((first, second) => {
    const [a, b] = [versionOf(first), versionOf(second)];
    return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  });
  return tags.at(-1);
}

try {
  if (localTemplate) {
    templateRoot = realpathSync(resolve(localTemplate));
    if (templateRoot === realpathSync(projectRoot)) {
      throw new Error("--from points at this project itself.");
    }
    try {
      targetCommit = git(["-C", templateRoot, "rev-parse", "HEAD"]);
      targetRef = git([
        "-C",
        templateRoot,
        "rev-parse",
        "--abbrev-ref",
        "HEAD",
      ]);
      try {
        targetRef = git([
          "-C",
          templateRoot,
          "describe",
          "--tags",
          "--exact-match",
          "--match",
          "core-v*",
        ]);
      } catch {
        // not on a core tag: the branch name stays
      }
      const uncommitted = git([
        "-C",
        templateRoot,
        "status",
        "--porcelain",
        "--",
        ...sharedFolders,
        ...sharedFiles,
      ]);
      if (uncommitted) {
        console.warn(
          `\n⚠ The local template has uncommitted core changes; ${lockFileName} can't point at them:\n${uncommitted}`,
        );
      }
    } catch {
      targetRef = "local folder";
      targetCommit = "unknown";
    }
    console.log(`\nUsing the local template in ${templateRoot}`);
  } else {
    targetRef = requestedRef ?? latestCoreTag();
    if (!targetRef) {
      throw new Error(
        `No core-v* tag in ${source} yet. Name a branch or commit: npm run sync-core -- --ref claude/main`,
      );
    }
    temporaryFolder = mkdtempSync(join(tmpdir(), "dekom-core-"));
    // Blobless clone: the full history for the changelog, file contents only for the ref
    console.log(`\nFetching ${source} at ${targetRef} ...`);
    git([
      "clone",
      "--quiet",
      "--filter=blob:none",
      "--no-checkout",
      source,
      temporaryFolder,
    ]);
    git(["-C", temporaryFolder, "checkout", "--quiet", targetRef]);
    templateRoot = temporaryFolder;
    targetCommit = git(["-C", templateRoot, "rev-parse", "HEAD"]);
  }

  // ---- 3. What changed in the template since the last sync ----

  const isUpToDate =
    lock?.commit === targetCommit && targetCommit !== "unknown";
  let changelog = "";
  if (lock?.commit && !isUpToDate && targetCommit !== "unknown") {
    try {
      changelog = git([
        "-C",
        templateRoot,
        "log",
        "--oneline",
        "--no-merges",
        `${lock.commit}..${targetCommit}`,
        "--",
        ...sharedFolders,
        ...sharedFiles,
      ]);
    } catch {
      changelog = "(the last synced commit is not in this template's history)";
    }
  }

  console.log(
    `\nProject: ${lock ? `${lock.ref} (${lock.commit.slice(0, 7)})` : "never synced"}`,
  );
  console.log(`Template: ${targetRef} (${targetCommit.slice(0, 7)})`);
  if (isUpToDate) console.log("Core is up to date.");
  if (changelog)
    console.log(`\nCore changes since the last sync:\n${changelog}`);

  if (isCheckOnly) {
    process.exitCode = drift?.hasDrift ? 1 : 0;
  } else {
    if (drift?.hasDrift && !isForced) {
      throw new Error(
        "Nothing changed. Run again with --force to replace those files.",
      );
    }
    if (!lock && existsSync(join(projectRoot, "src/core")) && !isForced) {
      throw new Error(
        `No ${lockFileName} yet, so local edits to src/core can't be told apart. Run again with --force to replace src/core.`,
      );
    }

    // ---- 4. Copy ----
    for (const folder of sharedFolders) {
      rmSync(join(projectRoot, folder), { recursive: true, force: true });
      cpSync(join(templateRoot, folder), join(projectRoot, folder), {
        recursive: true,
      });
    }
    for (const file of sharedFiles) {
      if (existsSync(join(templateRoot, file))) {
        cpSync(join(templateRoot, file), join(projectRoot, file));
      }
    }
    console.log(`\n✔ Replaced ${[...sharedFolders, "scripts/"].join(", ")}`);

    // ---- 5. Dependencies and scripts ----
    const templatePackage = readJson(join(templateRoot, "package.json"));
    const changes = [];
    if (!keepsDependencies) {
      for (const section of ["dependencies", "devDependencies"]) {
        for (const [name, version] of Object.entries(
          templatePackage[section] ?? {},
        )) {
          const projectSection = (projectPackage[section] ??= {});
          const otherSection =
            section === "dependencies" ? "devDependencies" : "dependencies";
          const current =
            projectSection[name] ?? projectPackage[otherSection]?.[name];
          if (current === version) continue;
          if (projectPackage[otherSection]?.[name]) {
            projectPackage[otherSection][name] = version;
          } else {
            projectSection[name] = version;
          }
          changes.push(`${name} ${current ?? "(new)"} → ${version}`);
        }
      }
    }
    for (const scriptName of sharedPackageScripts) {
      const command = templatePackage.scripts?.[scriptName];
      if (command && projectPackage.scripts?.[scriptName] !== command) {
        projectPackage.scripts[scriptName] = command;
        changes.push(`script "${scriptName}"`);
      }
    }
    if (changes.length > 0) {
      writeFileSync(
        join(projectRoot, "package.json"),
        JSON.stringify(projectPackage, null, 2) + "\n",
      );
      console.log(`✔ package.json:\n  ${changes.join("\n  ")}`);
    }

    // ---- 6. Lock ----
    writeLock(projectRoot, {
      source,
      ref: targetRef,
      commit: targetCommit,
    });
    console.log(`✔ ${lockFileName} → ${targetRef}`);

    console.log(
      `\nNext: ${changes.length > 0 ? "npm install, then " : ""}npm run compile, and commit core, scripts, package.json and ${lockFileName} together.`,
    );
  }
} catch (error) {
  console.error(`\n✖ ${error.message}`);
  process.exitCode = 1;
} finally {
  if (temporaryFolder) {
    rmSync(temporaryFolder, { recursive: true, force: true });
  }
}
