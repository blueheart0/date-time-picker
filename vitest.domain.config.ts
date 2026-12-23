import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src")
    }
  },
  test: {
    environment: "node",
    globals: false,
    include: [
      "tests/specs/date-time-domain.spec.ts",
      "tests/specs/calendar-systems.spec.ts"
    ]
  }
});
