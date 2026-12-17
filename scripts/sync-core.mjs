// npm run sync-core: updates src/core and the shared scripts of a project to
// the state of the template. The script does not change the project files (config,
// joins, routes, strings, pages, emulator scenario).
//
//   npm run sync-core                       uses the latest core-v* tag of the template on GitHub
//   npm run sync-core -- --ref claude/main  uses a branch, tag or commit
//   npm run sync-core -- --from ../dekom-ch5-react-template   uses a local template folder
//   npm run sync-core -- --check            only reports: is core old? Is it edited locally?
//   npm run sync-core -- --force            replaces core, also if it was edited in this project
//   npm run sync-core -- --keep-dependencies   does not change the versions in package.json
//
// core.lock.json records the template commit and a hash of each shared file.
// Thus, the script finds a core edit in a project before the next sync deletes it.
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

// ---- 1. The current state of the project ----

const lock = readLock(projectRoot);
const projectPackage = readJson(join(projectRoot, "package.json"));
if (!lock && projectPackage.name === "dekom-ch5-react-template") {
  stop(
    "This is the template. Run sync-core only in a project that you made from the template.",
  );
}
const source = lock?.source ?? templateRepositoryUrl;

const drift = lock ? findDrift(projectRoot, lock) : undefined;
if (drift?.hasDrift) {
  console.log(`\nCore files changed in this project after the last sync:`);
  for (const file of drift.edited) console.log(`  edited   ${file}`);
  for (const file of drift.deleted) console.log(`  deleted  ${file}`);
  for (const file of drift.added) console.log(`  added    ${file}`);
  console.log(
    "\nPut the fixes into the template first, so that all projects get them.",
  );
}

// ---- 2. The template that is the source of the sync ----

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
      throw new Error(
        "--from points to this project. Give the path of the template.",
      );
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
        // The commit has no core tag. Keep the branch name.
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
          `\n⚠ The local template has core changes that are not committed. ${lockFileName} cannot record them:\n${uncommitted}`,
        );
      }
    } catch {
      targetRef = "local folder";
      targetCommit = "unknown";
    }
    console.log(`\nThe source is the local template in ${templateRoot}`);
  } else {
    targetRef = requestedRef ?? latestCoreTag();
    if (!targetRef) {
      throw new Error(
        `${source} has no core-v* tag. Give a branch or commit: npm run sync-core -- --ref claude/main`,
      );
    }
    temporaryFolder = mkdtempSync(join(tmpdir(), "dekom-core-"));
    // Blobless clone: it gets the full history for the changelog, but the file contents only for the ref
    console.log(`\nGetting ${source} at ${targetRef} ...`);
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

  // ---- 3. The template changes after the last sync ----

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
      changelog =
        "(the history of this template does not contain the last synced commit)";
    }
  }

  console.log(
    `\nProject: ${lock ? `${lock.ref} (${lock.commit.slice(0, 7)})` : "no sync yet"}`,
  );
  console.log(`Template: ${targetRef} (${targetCommit.slice(0, 7)})`);
  if (isUpToDate) console.log("Core is up to date.");
  if (changelog)
    console.log(`\nCore changes after the last sync:\n${changelog}`);

  if (isCheckOnly) {
    process.exitCode = drift?.hasDrift ? 1 : 0;
  } else {
    if (drift?.hasDrift && !isForced) {
      throw new Error(
        "The script did not change files. To replace the files above, run the script again with --force.",
      );
    }
    if (!lock && existsSync(join(projectRoot, "src/core")) && !isForced) {
      throw new Error(
        `There is no ${lockFileName}. Thus, the script cannot find local edits to src/core. To replace src/core, run the script again with --force.`,
      );
    }

    // ---- 4. Copy the files ----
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

    // ---- 6. Write the lock file ----
    writeLock(projectRoot, {
      source,
      ref: targetRef,
      commit: targetCommit,
    });
    console.log(`✔ ${lockFileName} → ${targetRef}`);

    console.log(
      `\nNext steps: ${changes.length > 0 ? "run npm install. Then " : ""}run npm run compile. Commit core, scripts, package.json and ${lockFileName} together.`,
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
