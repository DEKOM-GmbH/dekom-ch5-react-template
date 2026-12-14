import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { viteStaticCopy } from "vite-plugin-static-copy";

// Crestron libraries are loaded as classic <script> tags from index.html, so they
// must sit flat next to index.html in dist/. They are copied from node_modules so
// they always match the versions in package.json.
// Images, logos and the favicon live in public/assets/ and need no copy target.
const crestronLibraries = [
  // WebXPanel first (index.html loads it before CrComLib)
  "node_modules/@crestron/ch5-webxpanel/dist/umd/index.js",
  // The WebXPanel worker has a hashed file name: match it by glob so an update can't drop it
  "node_modules/@crestron/ch5-webxpanel/dist/umd/*.worker.js",
  "node_modules/@crestron/ch5-crcomlib/build_bundles/umd/cr-com-lib.js",
];

const packageVersion: string = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
).version;

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    viteSingleFile(),
    viteStaticCopy({
      targets: crestronLibraries.map((source) => ({
        src: source,
        dest: ".",
        rename: { stripBase: true },
      })),
    }),
  ],
  // Shown on the admin page, so a panel tells you which build it runs
  define: { __APP_VERSION__: JSON.stringify(packageVersion) },
  // Relative paths: the .ch5z is served from a sub folder on panels and processors
  base: "./",
  build: {
    sourcemap: mode === "development",
    // Older panel browsers: keeps rgba() colors from being converted to #rrggbbaa hex
    cssTarget: "chrome61",
  },
}));
