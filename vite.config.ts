import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { viteStaticCopy } from "vite-plugin-static-copy";

// index.html loads the Crestron libraries as classic <script> tags. Thus, they
// must be next to index.html in dist/, not in a subfolder. The build copies them from
// node_modules, so that they always agree with the versions in package.json.
// Images, logos and the favicon are in public/assets/. They do not need a copy target.
const crestronLibraries = [
  // WebXPanel is first (index.html loads it before CrComLib)
  "node_modules/@crestron/ch5-webxpanel/dist/umd/index.js",
  // The WebXPanel worker has a hashed file name. A glob finds it, so that an update cannot remove it.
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
  // The admin page shows the version. Thus, you can see which build a panel runs.
  define: { __APP_VERSION__: JSON.stringify(packageVersion) },
  // Relative paths: panels and processors serve the .ch5z from a subfolder
  base: "./",
  build: {
    sourcemap: mode === "development",
    // For older panel browsers: prevents the conversion of rgba() colors to #rrggbbaa hex
    cssTarget: "chrome61",
  },
}));
