import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const demoDir = path.join(rootDir, "build-demo");
const storybookDir = path.join(rootDir, "storybook-static");
const pagesDir = path.join(rootDir, "build-pages");
const pagesStorybookDir = path.join(pagesDir, "storybook");

const SPA_ROUTES = [
  "ko",
  "docs/api",
  "docs/theming",
  "docs/customizing",
  "docs/testing",
  "ko/docs/api",
  "ko/docs/theming",
  "ko/docs/customizing",
  "ko/docs/testing"
];

await rm(pagesDir, { recursive: true, force: true });
await mkdir(pagesDir, { recursive: true });
await cp(demoDir, pagesDir, { recursive: true });
await cp(storybookDir, pagesStorybookDir, { recursive: true });

const indexHtml = await readFile(path.join(demoDir, "index.html"), "utf8");
await writeFile(path.join(pagesDir, "404.html"), indexHtml, "utf8");

for (const route of SPA_ROUTES) {
  const dir = path.join(pagesDir, route);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "index.html"), indexHtml, "utf8");
}

await writeFile(path.join(pagesDir, ".nojekyll"), "", "utf8");

console.log(
  `Assembled GitHub Pages output at ${pagesDir} (root demo, ${SPA_ROUTES.length} static routes, 404 fallback, and /storybook/).`
);
