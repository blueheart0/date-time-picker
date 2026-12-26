import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  publicDir: false,
  css: {
    postcss: {
      plugins: [{
        postcssPlugin: "scope-library-theme",
        Rule(rule) {
          // Tailwind emits shared utility tokens such as --spacing on :root and :host.
          if (/^:root,\s*:host$/.test(rule.selector)) {
            rule.selector = ':where([data-dtp-root], [data-slot^="date-time-"], [data-slot="calendar"], [data-slot="time-picker-panel"], [data-slot="popover-content"], [data-slot="dialog-content"], [data-slot="dialog-overlay"])';
          }
        }
      }]
    }
  },
  plugins: [
    react(),
    tailwindcss(),
    dts({
      tsconfigPath: "./tsconfig.build.json",
      bundleTypes: true,
      insertTypesEntry: true
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src")
    }
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    lib: {
      entry: {
        index: path.resolve(import.meta.dirname, "src/index.ts"),
        utils: path.resolve(import.meta.dirname, "src/utils.ts")
      },
      formats: ["es", "cjs"],
      fileName: (format, entryName) => (format === "es" ? `${entryName}.js` : `${entryName}.cjs`),
      cssFileName: "styles"
    },
    rollupOptions: {
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^date-fns($|\/)/,
        /^react-day-picker($|\/)/,
        /^radix-ui($|\/)/,
        /^lucide-react($|\/)/,
        "class-variance-authority",
        "clsx",
        "tailwind-merge"
      ],
      output: {
        banner: (chunk) => (chunk.name === "index" ? '"use client";\n' : "")
      }
    }
  }
});
