import { describe, expect, test } from "bun:test";
import { installMockLocalStorage } from "@ankred/toolkit-dev/testing";
import {
  readStorageJson,
  removeStorageItem,
  writeStorageJson,
} from "../src/core/storage.ts";
import {
  getNextThemeMode,
  getThemeModeIcon,
  getThemeModeLabel,
  isValidThemeMode,
  normalizeThemeMode,
  resolveColorMode,
  ThemeController,
} from "../src/core/themeControl.ts";

describe("themeControl", () => {
  test("有効モードの検証", () => {
    expect(isValidThemeMode("light")).toBe(true);
    expect(isValidThemeMode("dark")).toBe(true);
    expect(isValidThemeMode("system")).toBe(true);
    expect(isValidThemeMode("auto")).toBe(false);
    expect(isValidThemeMode(null)).toBe(false);
  });

  test("旧 auto 値を含むテーマモードの正規化", () => {
    expect(normalizeThemeMode("light")).toBe("light");
    expect(normalizeThemeMode("dark")).toBe("dark");
    expect(normalizeThemeMode("system")).toBe("system");
    expect(normalizeThemeMode("auto")).toBe("system");
    expect(normalizeThemeMode("unknown")).toBe("system");
    expect(normalizeThemeMode(null)).toBe("system");
    expect(normalizeThemeMode(undefined, "dark")).toBe("dark");
    expect(normalizeThemeMode("invalid", "light")).toBe("light");
  });

  test("実効カラーモードの解決", () => {
    expect(resolveColorMode("light", true)).toBe("light");
    expect(resolveColorMode("dark", false)).toBe("dark");
    expect(resolveColorMode("system", true)).toBe("dark");
    expect(resolveColorMode("system", false)).toBe("light");
  });

  test("テーマ切替サイクル（3 値・2 値）", () => {
    expect(getNextThemeMode("light", true)).toBe("dark");
    expect(getNextThemeMode("dark", true)).toBe("system");
    expect(getNextThemeMode("system", true)).toBe("light");

    expect(getNextThemeMode("dark", false)).toBe("light");
    expect(getNextThemeMode("light", false)).toBe("dark");
    expect(getNextThemeMode("system", false)).toBe("dark");
  });

  test("アイコン名および日本語ラベル", () => {
    expect(getThemeModeIcon("light")).toBe("light_mode");
    expect(getThemeModeIcon("dark")).toBe("dark_mode");
    expect(getThemeModeIcon("system")).toBe("brightness_auto");

    expect(getThemeModeLabel("light")).toBe("ライト");
    expect(getThemeModeLabel("dark")).toBe("ダーク");
    expect(getThemeModeLabel("system")).toBe("システム連動");
  });

  test("ThemeController の非 DOM 環境での安全な動作", () => {
    const controller = new ThemeController({
      allowSystem: false,
      defaultMode: "dark",
    });
    expect(controller.mode).toBe("dark");
    expect(controller.resolved).toBe("dark");

    const next = controller.cycle();
    expect(next).toEqual({ mode: "light", resolved: "light" });
    expect(controller.mode).toBe("light");

    const cleanup = controller.observeSystemTheme();
    cleanup();
  });

  test("ThemeController.restore が旧 auto 保存値を system へ復元し、readStorageJson が汚染キーを遮断する", () => {
    const mock = installMockLocalStorage({
      ankred_toolkit_ui_theme_mode: "auto",
      poisoned_json: '{"__proto__":{"polluted":true},"ok":1}',
    });
    try {
      const controller = new ThemeController({ defaultMode: "dark" });
      expect(controller.restore()).toBe("system");

      expect(readStorageJson("poisoned_json", { ok: 0 })).toEqual({ ok: 0 });
      writeStorageJson("valid_json", { count: 3 });
      expect(
        readStorageJson(
          "valid_json",
          { count: 0 },
          (v): v is { count: number } =>
            typeof v === "object" &&
            v !== null &&
            typeof (v as { count?: unknown }).count === "number",
        ),
      ).toEqual({ count: 3 });
      removeStorageItem("valid_json");
      expect(readStorageJson("valid_json", { count: 0 })).toEqual({ count: 0 });
    } finally {
      mock.restore();
    }
  });
});
