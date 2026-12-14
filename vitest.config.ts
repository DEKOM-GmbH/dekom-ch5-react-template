import { defineConfig } from "vitest/config";

// Unit tests for core logic. Kept apart from vite.config.ts so the build
// plugins (single file, static copy) never run during tests.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
