import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  listFilesRecursive,
  verifyDistExportsSync,
  verifyPackageJsonFiles,
} from "@ankred/toolkit-dev/packageVerify";
import { compile, compileModule } from "svelte/compiler";
import { buildToolkitUiExports } from "../scripts/buildExports.ts";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const DIST_DIR = path.resolve(REPO_ROOT, "dist");

describe("dist 公開成果物の同期・互換性検証", () => {
  test("dist/ が src/ から生成された最新成果物と完全一致し、.ts 参照・import type・<script lang='ts'> を含まないこと", async () => {
    const expected = await buildToolkitUiExports(REPO_ROOT, {
      write: false,
      format: true,
    });
    const result = verifyDistExportsSync({
      rootDir: REPO_ROOT,
      expectedFiles: expected,
    });
    expect(result.runtimeFiles.length).toBeGreaterThan(0);
  }, 30_000);

  test("package.json の公開ターゲットと files 収録に不整合がないこと", () => {
    const result = verifyPackageJsonFiles({ rootDir: REPO_ROOT });
    expect(result.checkedTargets.length).toBeGreaterThan(0);
  });

  test("dist/ 配下の .svelte.js が TS トランスパイラなしで compileModule() を直接通過すること", () => {
    const svelteModules = listFilesRecursive(DIST_DIR).filter((f) =>
      f.endsWith(".svelte.js"),
    );
    expect(svelteModules.length).toBeGreaterThan(0);

    for (const rel of svelteModules) {
      const content = readFileSync(path.resolve(DIST_DIR, rel), "utf8");
      const compiled = compileModule(content, {
        filename: rel,
        generate: "client",
      });
      expect(compiled.js.code.length).toBeGreaterThan(0);
    }
  });

  test("dist/ 配下の .svelte が TS プリプロセッサなしで compile() を直接通過すること", () => {
    const svelteComponents = listFilesRecursive(DIST_DIR).filter((f) =>
      f.endsWith(".svelte"),
    );
    expect(svelteComponents.length).toBeGreaterThan(0);

    for (const rel of svelteComponents) {
      const content = readFileSync(path.resolve(DIST_DIR, rel), "utf8");
      const compiled = compile(content, {
        filename: rel,
        generate: "client",
      });
      expect(compiled.js.code.length).toBeGreaterThan(0);
    }
  });

  test("dist/styles.css および追加コンポーネント成果物が公開設定と整合していること", () => {
    const pkg = JSON.parse(
      readFileSync(path.resolve(REPO_ROOT, "package.json"), "utf8"),
    ) as { exports: Record<string, unknown> };
    expect(pkg.exports["./styles.css"]).toBe("./dist/styles.css");

    const distFiles = new Set(listFilesRecursive(DIST_DIR));
    expect(distFiles.has("styles.css")).toBe(true);
    expect(distFiles.has("components/Dialog.svelte")).toBe(true);
    expect(distFiles.has("components/Dialog.svelte.d.ts")).toBe(true);
    expect(distFiles.has("components/FieldDropdown.svelte")).toBe(true);
    expect(distFiles.has("components/FieldDropdown.svelte.d.ts")).toBe(true);
    expect(distFiles.has("components/SettingsDialog.svelte")).toBe(true);
    expect(distFiles.has("components/SettingsAboutPanel.svelte")).toBe(true);
    expect(distFiles.has("components/SettingsUpdatePanel.svelte")).toBe(true);
    expect(distFiles.has("components/SettingsDialog.svelte.d.ts")).toBe(true);
    expect(distFiles.has("components/SettingsAboutPanel.svelte.d.ts")).toBe(
      true,
    );
    expect(distFiles.has("components/SettingsUpdatePanel.svelte.d.ts")).toBe(
      true,
    );

    const cssContent = readFileSync(
      path.resolve(DIST_DIR, "styles.css"),
      "utf8",
    );
    expect(cssContent).toContain(".ank-app-shell");
    expect(cssContent).toContain(".ank-app-scroll");
    expect(cssContent).toContain("scrollbar-width: thin");
    expect(cssContent).toContain("::-webkit-scrollbar");
  });
});
