import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist", "archive", "node_modules"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      // React Compiler-era rules: catch subscriptions rebuilt every render,
      // side effects during render, and other bugs found in past projects
      reactHooks.configs.flat["recommended-latest"],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    // Pages and components talk to the processor only through core hooks
    // (useDigitalJoin, CrButton, sendJoin, ...). Raw CrComLib calls were the
    // source of most subscription leaks in past projects.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/core/**"],
    rules: {
      "no-restricted-properties": [
        "error",
        {
          object: "window",
          property: "CrComLib",
          message:
            "Use the hooks and components from src/core (useDigitalJoin, CrButton, sendJoin, ...).",
        },
      ],
    },
  },
  {
    files: ["*.{js,mjs}", "scripts/**/*.{js,mjs}"],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: globals.node,
    },
  },
]);
