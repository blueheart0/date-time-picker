import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const rootDir = path.resolve(import.meta.dirname, "../..");

interface RegistryFileEntry {
  path: string;
  type: string;
  target?: string;
  content?: string;
}

interface RegistryItem {
  $schema?: string;
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: RegistryFileEntry[];
}

interface RegistryManifest {
  $schema: string;
  name: string;
  homepage: string;
  items: RegistryItem[];
}

describe("shadcn CLI registry.json artifacts", () => {
  const manifest = JSON.parse(
    readFileSync(path.join(rootDir, "registry.json"), "utf8")
  ) as RegistryManifest;

  it("declares valid shadcn registry metadata and core items", () => {
    expect(manifest.$schema).toBe("https://ui.shadcn.com/schema/registry.json");
    expect(manifest.name).toBe("@blueheart0/date-time-picker");
    expect(manifest.homepage).toBe("https://blueheart0.github.io/date-time-picker/");

    const names = manifest.items.map(item => item.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "date-time-picker",
        "date-time-field",
        "date-time-range-picker",
        "time-picker-panel"
      ])
    );
  });

  it("keeps compiled public/r/*.json files synchronized with source files", () => {
    const publicIndex = JSON.parse(
      readFileSync(path.join(rootDir, "public/r/registry.json"), "utf8")
    ) as RegistryManifest;
    expect(publicIndex).toEqual(manifest);

    for (const item of manifest.items) {
      const compiled = JSON.parse(
        readFileSync(path.join(rootDir, "public/r", `${item.name}.json`), "utf8")
      ) as RegistryItem;

      expect(compiled.$schema).toBe(
        "https://ui.shadcn.com/schema/registry-item.json"
      );
      expect(compiled.name).toBe(item.name);
      expect(compiled.files).toHaveLength(item.files.length);

      for (const compiledFile of compiled.files) {
        const sourceContent = readFileSync(
          path.join(rootDir, compiledFile.path),
          "utf8"
        );
        expect(compiledFile.content).toBe(sourceContent);
        if (compiledFile.type === "registry:file") {
          expect(compiledFile.target).toBeTruthy();
        }
      }
    }
  });
});
