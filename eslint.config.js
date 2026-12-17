import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist", "dist-emulator", "archive", "node_modules"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      // React Compiler rules: they find subscriptions that each render makes again,
      // side effects during render, and other bugs from past projects
      reactHooks.configs.flat["recommended-latest"],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    // Pages and components must use only the core hooks to communicate with the processor
    // (useDigitalJoin, CrButton, sendJoin, ...). In past projects, direct CrComLib
    // calls caused most of the subscription leaks.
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
