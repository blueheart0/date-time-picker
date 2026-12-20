import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const demoDir = path.join(rootDir, "build-demo");
const storybookDir = path.join(rootDir, "storybook-static");
const pagesDir = path.join(rootDir, "build-pages");
const pagesStorybookDir = path.join(pagesDir, "storybook");

await rm(pagesDir, { recursive: true, force: true });
await mkdir(pagesDir, { recursive: true });
await cp(demoDir, pagesDir, { recursive: true });
await cp(storybookDir, pagesStorybookDir, { recursive: true });
await writeFile(path.join(pagesDir, ".nojekyll"), "", "utf8");

console.log(
  `Assembled GitHub Pages output at ${pagesDir} (demo at / and Storybook at /storybook/).`
);
