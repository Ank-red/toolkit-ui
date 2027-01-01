import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  resolveActiveSettingsCategory,
  sanitizeExternalUrl,
  SETTINGS_DIALOG_BREAKPOINT_PX,
} from "../src/core/settingsDialog.ts";
import type { SettingsCategoryItem } from "../src/core/types.ts";

const REPO_ROOT = path.resolve(import.meta.dir, "..");

const SAMPLE_CATEGORIES: readonly SettingsCategoryItem[] = [
  { id: "general", label: "一般", icon: "tune", description: "基本設定" },
  { id: "about", label: "ソフトウェア情報", icon: "info" },
];

describe("settingsDialog 補助ロジック", () => {
  test("有効カテゴリの解決（未指定・不存在 ID は先頭カテゴリへフォールバック）", () => {
    expect(resolveActiveSettingsCategory([], "general")).toBeNull();
    expect(resolveActiveSettingsCategory(SAMPLE_CATEGORIES, "")?.id).toBe(
      "general",
    );
    expect(
      resolveActiveSettingsCategory(SAMPLE_CATEGORIES, "missing")?.id,
    ).toBe("general");
    expect(resolveActiveSettingsCategory(SAMPLE_CATEGORIES, "about")?.id).toBe(
      "about",
    );
  });

  test("外部リンク URL の安全なスキーム検証", () => {
    expect(sanitizeExternalUrl("https://ank.red")).toBe("https://ank.red/");
    expect(sanitizeExternalUrl("http://example.com/path")).toBe(
      "http://example.com/path",
    );
    expect(sanitizeExternalUrl("mailto:test@example.com")).toBe(
      "mailto:test@example.com",
    );
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeUndefined();
    expect(
      sanitizeExternalUrl("data:text/html,<script></script>"),
    ).toBeUndefined();
    expect(sanitizeExternalUrl("/relative")).toBeUndefined();
    expect(sanitizeExternalUrl("   ")).toBeUndefined();
    expect(sanitizeExternalUrl(undefined)).toBeUndefined();
  });
});

describe("Dialog / SettingsDialog / SettingsAboutPanel 構造規約", () => {
  test("Dialog はネイティブ <dialog> を 1 個持ち、SettingsDialog は単一 DOM で nav / panel / data-mobile-view を各 1 個だけ持つこと", () => {
    const dialogSource = readFileSync(
      path.resolve(REPO_ROOT, "src/components/Dialog.svelte"),
      "utf8",
    );
    const dialogMarkup = dialogSource.split("<style>")[0] ?? dialogSource;
    const dialogCount = (dialogMarkup.match(/<dialog\b/g) ?? []).length;

    expect(dialogCount).toBe(1);
    expect(dialogSource).toContain("prefers-reduced-motion: reduce");
    expect(dialogSource).toContain("overscroll-behavior: contain");
    expect(dialogSource).toContain(
      `@media (max-width: ${SETTINGS_DIALOG_BREAKPOINT_PX - 0.02}px)`,
    );

    const source = readFileSync(
      path.resolve(REPO_ROOT, "src/components/SettingsDialog.svelte"),
      "utf8",
    );
    const markup = source.split("<style>")[0] ?? source;

    const nestedDialogTagCount = (markup.match(/<dialog\b/g) ?? []).length;
    const dialogComponentCount = (markup.match(/<Dialog\b/g) ?? []).length;
    const navCount = (markup.match(/<nav\b/g) ?? []).length;
    const panelSectionCount = (
      markup.match(/<section[^>]*class="[^"]*ank-settings-panel/g) ?? []
    ).length;
    const mobileViewAttrCount = (markup.match(/data-mobile-view=/g) ?? [])
      .length;

    expect(nestedDialogTagCount).toBe(0);
    expect(dialogComponentCount).toBe(1);
    expect(navCount).toBe(1);
    expect(panelSectionCount).toBe(1);
    expect(mobileViewAttrCount).toBe(1);
    expect(markup).toContain('aria-label="設定カテゴリ"');
    expect(source).toContain("grid-template-columns: 15.5rem minmax(0, 1fr)");
    expect(source).toContain(
      `@media (max-width: ${SETTINGS_DIALOG_BREAKPOINT_PX - 0.02}px)`,
    );
  });

  test("SettingsAboutPanel がバージョン等幅表示・折りたたみ変更履歴・安全なリンク検証を備えること", () => {
    const source = readFileSync(
      path.resolve(REPO_ROOT, "src/components/SettingsAboutPanel.svelte"),
      "utf8",
    );

    expect(source).toContain("tabular-nums");
    expect(source).toContain("--font-mono");
    expect(source).toContain("<details");
    expect(source).toContain("groupChangelogCommits");
    expect(source).toContain("sanitizeExternalUrl");
    expect(source).toContain("updateSection");
  });
});

describe("MPL-2.0 単一ライセンスおよびスタイル基盤検証", () => {
  test("package.json とライセンスファイル群が MPL-2.0 単一であること", () => {
    const pkg = JSON.parse(
      readFileSync(path.resolve(REPO_ROOT, "package.json"), "utf8"),
    ) as { license: string; files: string[] };

    expect(pkg.license).toBe("MPL-2.0");
    expect(pkg.files).toContain("LICENSE");
    expect(pkg.files).not.toContain("LICENSE-MPL-2.0");
    expect(pkg.files).not.toContain("LICENSE-GPL-3.0");
    expect(existsSync(path.resolve(REPO_ROOT, "LICENSE-MPL-2.0"))).toBe(false);
    expect(existsSync(path.resolve(REPO_ROOT, "LICENSE-GPL-3.0"))).toBe(false);

    const licenseText = readFileSync(
      path.resolve(REPO_ROOT, "LICENSE"),
      "utf8",
    );
    expect(licenseText.startsWith("Mozilla Public License Version 2.0")).toBe(
      true,
    );
    expect(licenseText).toContain("held to be\nunenforceable");
    expect(licenseText).not.toContain("held to be\nenforceable");
  });

  test("src/styles.css がシェルユーティリティと最スリムスクロールバーを定義していること", () => {
    const css = readFileSync(path.resolve(REPO_ROOT, "src/styles.css"), "utf8");
    expect(css).toContain("html:has(.ank-app-shell)");
    expect(css).toContain("body:has(.ank-app-shell)");
    expect(css).toContain(".ank-app-shell");
    expect(css).toContain(".ank-app-scroll");
    expect(css).toContain("scrollbar-width: thin");
    expect(css).toContain("rgb(128 128 128 / 18%)");
    expect(css).toContain("rgb(128 128 128 / 50%)");
    expect(css).toContain("width: 4px");
    expect(css).toContain("height: 4px");
    expect(css).toContain("rgb(128 128 128 / 52%)");
  });
});
