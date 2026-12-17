// npm run joins: writes archive/join-list.csv from src/joins.ts for the
// SIMPL / C# programmer. Excel can open the file (semicolons, UTF-8 with BOM).
// npm run compile also runs this script. Thus, the list always agrees with the archive.
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "vite";

const outputPath = "archive/join-list.csv";
const kindOrder = { digital: 0, analog: 1, serial: 2 };
const kindLabel = { digital: "Digital", analog: "Analog", serial: "Serial" };

// Vite loads the TypeScript file in the same way as the app
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
let joinMap;
try {
  ({ joinMap } = await server.ssrLoadModule("/src/joins.ts"));
} finally {
  await server.close();
}

const isJoin = (value) =>
  value && typeof value === "object" && "kind" in value && "name" in value;

/** Makes the nested map flat. For example, presentation.sources[0] becomes "presentation.sources 1". */
function collectJoins(node, path, rows) {
  if (isJoin(node)) {
    rows.push({ kind: node.kind, number: node.name, name: path });
  } else if (Array.isArray(node)) {
    node.forEach((item, index) =>
      collectJoins(item, `${path} ${index + 1}`, rows),
    );
  } else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      collectJoins(value, path ? `${path}.${key}` : key, rows);
    }
  }
  return rows;
}

const rows = collectJoins(joinMap, "", []).sort(
  (first, second) =>
    kindOrder[first.kind] - kindOrder[second.kind] ||
    (Number(first.number) || Infinity) - (Number(second.number) || Infinity) ||
    first.number.localeCompare(second.number),
);

const quote = (text) =>
  /[;"\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
const lines = [
  "Typ;Join;Name",
  ...rows.map((row) =>
    [kindLabel[row.kind], row.number, row.name].map(quote).join(";"),
  ),
];
mkdirSync("archive", { recursive: true });
writeFileSync(outputPath, "﻿" + lines.join("\r\n") + "\r\n");

// One join with two names is frequently correct (press and feedback). But tell the user, so that they can examine it.
const namesByJoin = new Map();
for (const row of rows) {
  const key = `${kindLabel[row.kind]} ${row.number}`;
  namesByJoin.set(key, [...(namesByJoin.get(key) ?? []), row.name]);
}
const sharedJoins = [...namesByJoin].filter(([, names]) => names.length > 1);

console.log(`✔ ${outputPath}: ${rows.length} joins`);
for (const [join, names] of sharedJoins) {
  console.log(`  note: ${join} is used as ${names.join(" and ")}`);
}
