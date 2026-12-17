import { defineConfig } from "vitest/config";

// Unit tests for the core logic. This file is separate from vite.config.ts, so that
// the build plugins (single file, static copy) do not run during the tests.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
