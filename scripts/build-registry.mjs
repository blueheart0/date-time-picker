import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const registryManifestPath = path.join(rootDir, "registry.json");
const outputDir = path.join(rootDir, "public", "r");
const checkMode = process.argv.includes("--check");

const ALLOWED_FILE_TYPES = new Set([
  "registry:lib",
  "registry:block",
  "registry:component",
  "registry:ui",
  "registry:hook",
  "registry:theme",
  "registry:page",
  "registry:file",
  "registry:style",
  "registry:item"
]);

const manifestRaw = await readFile(registryManifestPath, "utf8");
const manifest = JSON.parse(manifestRaw);

if (!manifest.$schema || !manifest.name || !Array.isArray(manifest.items) || manifest.items.length === 0) {
  throw new Error("Invalid registry.json: expected $schema, name, and non-empty items array.");
}

if (!checkMode) {
  await mkdir(outputDir, { recursive: true });
}

const builtItems = [];

for (const item of manifest.items) {
  if (!item.name || !item.type || !Array.isArray(item.files) || item.files.length === 0) {
    throw new Error(`Invalid registry item: ${JSON.stringify(item.name)}`);
  }

  const compiledFiles = [];
  for (const fileEntry of item.files) {
    if (!ALLOWED_FILE_TYPES.has(fileEntry.type)) {
      throw new Error(`Unsupported file type "${fileEntry.type}" in item "${item.name}".`);
    }
    if ((fileEntry.type === "registry:file" || fileEntry.type === "registry:page") && !fileEntry.target) {
      throw new Error(`File "${fileEntry.path}" in "${item.name}" requires a "target" field.`);
    }

    const absPath = path.join(rootDir, fileEntry.path);
    const content = await readFile(absPath, "utf8");
    const compiled = {
      path: fileEntry.path,
      type: fileEntry.type,
      ...(fileEntry.target ? { target: fileEntry.target } : {}),
      content
    };
    compiledFiles.push(compiled);
  }

  // Verify local import closure so standalone shadcn CLI installs never miss files
  const includedPaths = new Set(compiledFiles.map(f => f.path));
  const registryDeps = new Set(item.registryDependencies ?? []);
  for (const file of compiledFiles) {
    if (!/\.(ts|tsx)$/.test(file.path)) continue;
    const importMatches = file.content.matchAll(/from\s+["']([^"']+)["']/g);
    for (const match of importMatches) {
      const spec = match[1];
      if (!spec.startsWith("@/") && !spec.startsWith("./") && !spec.startsWith("../")) {
        continue;
      }
      if (spec === "@/lib/utils") continue;
      if (spec.startsWith("@/components/ui/")) {
        const uiName = spec.replace("@/components/ui/", "");
        if (registryDeps.has(uiName)) continue;
        if (includedPaths.has(`src/components/ui/${uiName}.tsx`)) continue;
        throw new Error(
          `Registry item "${item.name}" file "${file.path}" imports "${spec}", which is missing from files and registryDependencies.`
        );
      }
      const baseDir = spec.startsWith("@/")
        ? path.join(rootDir, "src")
        : path.dirname(path.join(rootDir, file.path));
      const relSpec = spec.startsWith("@/") ? spec.slice(2) : spec;
      const resolvedBase = path.relative(rootDir, path.resolve(baseDir, relSpec));
      const candidates = [
        resolvedBase,
        `${resolvedBase}.ts`,
        `${resolvedBase}.tsx`,
        path.join(resolvedBase, "index.ts"),
        path.join(resolvedBase, "index.tsx")
      ];
      if (!candidates.some(c => includedPaths.has(c))) {
        throw new Error(
          `Registry item "${item.name}" file "${file.path}" imports "${spec}", which is not included in item.files.`
        );
      }
    }
  }

  const registryItemJson = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    ...(item.author ? { author: item.author } : {}),
    ...(item.dependencies ? { dependencies: item.dependencies } : {}),
    ...(item.devDependencies ? { devDependencies: item.devDependencies } : {}),
    ...(item.registryDependencies ? { registryDependencies: item.registryDependencies } : {}),
    files: compiledFiles,
    ...(item.categories ? { categories: item.categories } : {}),
    ...(item.docs ? { docs: item.docs } : {})
  };

  builtItems.push({
    fileName: `${item.name}.json`,
    payload: `${JSON.stringify(registryItemJson, null, 2)}\n`
  });
}

const indexPayload = `${JSON.stringify(manifest, null, 2)}\n`;
builtItems.unshift({
  fileName: "registry.json",
  payload: indexPayload
});

if (checkMode) {
  const mismatches = [];
  for (const { fileName, payload } of builtItems) {
    const targetPath = path.join(outputDir, fileName);
    try {
      const existing = await readFile(targetPath, "utf8");
      if (existing !== payload) {
        mismatches.push(`${fileName} is out of date (run "pnpm run build:registry")`);
      }
    } catch {
      mismatches.push(`${fileName} is missing (run "pnpm run build:registry")`);
    }
  }
  if (mismatches.length > 0) {
    console.error("Registry check failed:\n" + mismatches.map(m => `  - ${m}`).join("\n"));
    process.exit(1);
  }
  console.log(`Registry check passed (${builtItems.length} files up to date in public/r/).`);
} else {
  for (const { fileName, payload } of builtItems) {
    await writeFile(path.join(outputDir, fileName), payload, "utf8");
  }
  console.log(`Built ${builtItems.length} shadcn registry files in ${outputDir}.`);
}
