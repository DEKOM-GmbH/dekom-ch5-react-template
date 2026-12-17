// What `npm run sync-core` shares between the template and the projects, and
// how core.lock.json records it. Used by sync-core.mjs and new-project.mjs.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

export const templateRepositoryUrl =
  "https://github.com/DEKOM-GmbH/dekom-ch5-react-template.git";

export const lockFileName = "core.lock.json";

/** Copied as a whole: everything inside is replaced, files removed in the template are removed */
export const sharedFolders = ["src/core"];

/** Tooling that belongs to core; project files (src/config.ts, joins, pages, ...) are never listed */
export const sharedFiles = [
  "scripts/coreFiles.mjs",
  "scripts/sync-core.mjs",
  "scripts/compile.mjs",
  "scripts/deploy.mjs",
  "scripts/smoke-test.mjs",
  "scripts/export-joins.mjs",
  "scripts/check-build.mjs",
];

/** package.json scripts that call the shared tooling */
export const sharedPackageScripts = [
  "build",
  "build:dev",
  "check",
  "compile",
  "deploy",
  "smoke",
  "joins",
  "sync-core",
];

const toPosixPath = (path) => path.split(sep).join("/");

function listFolder(root, folder) {
  const absoluteFolder = join(root, folder);
  if (!existsSync(absoluteFolder)) return [];
  return readdirSync(absoluteFolder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      toPosixPath(relative(root, join(entry.parentPath, entry.name))),
    );
}

/** Every shared file that exists below root, as posix paths, sorted */
export function listSharedFiles(root) {
  return [
    ...sharedFolders.flatMap((folder) => listFolder(root, folder)),
    ...sharedFiles.filter((file) => existsSync(join(root, file))),
  ].sort();
}

/** Content hash; line endings are ignored, so Windows checkouts don't look edited */
export function hashFile(root, file) {
  const content = readFileSync(join(root, file), "utf8").replace(/\r\n/g, "\n");
  return createHash("sha256").update(content).digest("hex");
}

export function hashSharedFiles(root) {
  return Object.fromEntries(
    listSharedFiles(root).map((file) => [file, hashFile(root, file)]),
  );
}

export function readLock(root) {
  const lockPath = join(root, lockFileName);
  return existsSync(lockPath)
    ? JSON.parse(readFileSync(lockPath, "utf8"))
    : undefined;
}

export function writeLock(root, { source, ref, commit }) {
  const lock = {
    source,
    ref,
    commit,
    syncedAt: new Date().toISOString(),
    files: hashSharedFiles(root),
  };
  writeFileSync(join(root, lockFileName), JSON.stringify(lock, null, 2) + "\n");
  return lock;
}

/**
 * Shared files changed inside the project since the last sync:
 * edited, deleted, or added next to the synced ones.
 */
export function findDrift(root, lock) {
  const current = hashSharedFiles(root);
  const edited = [];
  const deleted = [];
  for (const [file, hash] of Object.entries(lock.files)) {
    if (!(file in current)) deleted.push(file);
    else if (current[file] !== hash) edited.push(file);
  }
  const added = Object.keys(current).filter((file) => !(file in lock.files));
  return {
    edited,
    deleted,
    added,
    hasDrift: edited.length + deleted.length + added.length > 0,
  };
}
