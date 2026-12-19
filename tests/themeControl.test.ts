import { describe, expect, test } from "bun:test";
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
});
