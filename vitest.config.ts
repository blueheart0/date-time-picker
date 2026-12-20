import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src")
    }
  },
  test: {
    environment: "jsdom",
    globals: false,
    deps: {
      optimizer: {
        client: {
          enabled: true,
          include: ["lucide-react", "radix-ui", "react-day-picker", "date-fns"]
        }
      }
    },
    setupFiles: ["./src/test/setup.ts"],
    include: ["tests/**/*.spec.{ts,tsx}"]
  }
});
