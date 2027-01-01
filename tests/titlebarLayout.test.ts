import { describe, expect, test } from "bun:test";
import {
  applyTitlebarRootCssVars,
  computeTitlebarCssHeight,
  formatVersionLabel,
  isFlowTitlebarPosition,
  isValidCssVarName,
  resetTitlebarRootCssVars,
  resolveToneChipClass,
  SAFE_TOP_CSS_VAR,
  shouldRenderTitlebar,
  shouldShowCaptionButtons,
  TITLEBAR_HEIGHT_CSS_VAR,
} from "../src/core/titlebarLayout.ts";

describe("titlebarLayout", () => {
  test("visibility モードごとの描画判定", () => {
    expect(
      shouldRenderTitlebar({
        visibility: "auto",
        isTauri: false,
        isWcoActive: false,
      }),
    ).toBe(false);
    expect(
      shouldRenderTitlebar({
        visibility: "auto",
        isTauri: true,
        isWcoActive: false,
      }),
    ).toBe(true);
    expect(
      shouldRenderTitlebar({
        visibility: "auto",
        isTauri: false,
        isWcoActive: true,
      }),
    ).toBe(true);
    expect(
      shouldRenderTitlebar({
        visibility: "always",
        isTauri: false,
        isWcoActive: false,
      }),
    ).toBe(true);
    expect(
      shouldRenderTitlebar({
        visibility: "tauri-only",
        isTauri: false,
        isWcoActive: true,
      }),
    ).toBe(false);
    expect(
      shouldRenderTitlebar({
        visibility: "wco-only",
        isTauri: true,
        isWcoActive: false,
      }),
    ).toBe(false);
  });

  test("キャプション 3 ボタンの表示判定（PWA WCO 時は自動抑止）", () => {
    expect(
      shouldShowCaptionButtons({
        showWindowControls: "auto",
        isTauri: true,
        hasAdapter: true,
        isWcoActive: false,
      }),
    ).toBe(true);
    expect(
      shouldShowCaptionButtons({
        showWindowControls: "auto",
        isTauri: false,
        hasAdapter: false,
        isWcoActive: true,
      }),
    ).toBe(false);
    expect(
      shouldShowCaptionButtons({
        showWindowControls: "auto",
        isTauri: true,
        hasAdapter: true,
        isWcoActive: true,
      }),
    ).toBe(false);
    expect(
      shouldShowCaptionButtons({
        showWindowControls: "always",
        isTauri: false,
        hasAdapter: false,
        isWcoActive: true,
      }),
    ).toBe(true);
    expect(
      shouldShowCaptionButtons({
        showWindowControls: "never",
        isTauri: true,
        hasAdapter: true,
        isWcoActive: false,
      }),
    ).toBe(false);
  });

  test("CSS 高さの算出", () => {
    expect(
      computeTitlebarCssHeight({
        visible: false,
        position: "fixed",
        isWcoActive: false,
      }),
    ).toBe("0px");
    expect(
      computeTitlebarCssHeight({
        visible: true,
        position: "fixed",
        isWcoActive: false,
        height: "2.25rem",
      }),
    ).toBe("2.25rem");
    expect(
      computeTitlebarCssHeight({
        visible: true,
        position: "fixed",
        isWcoActive: true,
        height: "2.25rem",
      }),
    ).toBe("env(titlebar-area-height, 2.25rem)");
    expect(
      computeTitlebarCssHeight({
        visible: true,
        position: "static",
        isWcoActive: true,
        height: "44px",
      }),
    ).toBe("max(44px, env(titlebar-area-height, 44px))");
    expect(
      computeTitlebarCssHeight({
        visible: true,
        position: "flow",
        isWcoActive: true,
        height: "2.25rem",
      }),
    ).toBe("max(2.25rem, env(titlebar-area-height, 2.25rem))");
  });

  test("フロー配置判定と二重パディング防止（syncSafeTop: false）", () => {
    expect(isFlowTitlebarPosition("fixed")).toBe(false);
    expect(isFlowTitlebarPosition("sticky")).toBe(false);
    expect(isFlowTitlebarPosition("static")).toBe(true);
    expect(isFlowTitlebarPosition("flow")).toBe(true);

    const store = new Map<string, string>();
    const fakeRoot = {
      style: {
        setProperty(name: string, value: string) {
          store.set(name, value);
        },
        removeProperty(name: string) {
          store.delete(name);
          return "";
        },
      },
    } as unknown as HTMLElement;

    applyTitlebarRootCssVars({
      cssHeight: "2.25rem",
      syncRootCssVars: true,
      syncSafeTop: false,
      syncBeerCssTop: true,
      rootElement: fakeRoot,
    });

    expect(store.get(TITLEBAR_HEIGHT_CSS_VAR)).toBe("2.25rem");
    expect(store.get(SAFE_TOP_CSS_VAR)).toBe("env(safe-area-inset-top, 0px)");
    expect(store.get("--top")).toBe("var(--ank-safe-top)");
  });

  test("バージョン表記整形とトーンクラス変換", () => {
    expect(formatVersionLabel("1.2.3")).toBe("v1.2.3");
    expect(formatVersionLabel("v1.2.3-pre.1")).toBe("v1.2.3-pre.1");
    expect(formatVersionLabel("V2.0.0")).toBe("v2.0.0");
    expect(formatVersionLabel("開発中 (未リリース)")).toBe(
      "開発中 (未リリース)",
    );
    expect(formatVersionLabel("Unreleased")).toBe("Unreleased");
    expect(formatVersionLabel("   ")).toBe("");
    expect(formatVersionLabel(undefined)).toBe("");

    expect(resolveToneChipClass("primary")).toBe("fill primary");
    expect(resolveToneChipClass("warning")).toBe("tertiary-container");
    expect(resolveToneChipClass("neutral")).toBe("border");
  });

  test("CSS カスタムプロパティ名の検証と同期・リセット", () => {
    expect(isValidCssVarName("--app-titlebar-height")).toBe(true);
    expect(isValidCssVarName("invalid")).toBe(false);
    expect(isValidCssVarName("--bad;color:red")).toBe(false);

    const store = new Map<string, string>();
    const fakeRoot = {
      style: {
        setProperty(name: string, value: string) {
          store.set(name, value);
        },
        removeProperty(name: string) {
          store.delete(name);
          return "";
        },
      },
    } as unknown as HTMLElement;

    applyTitlebarRootCssVars({
      cssHeight: "2.25rem",
      syncRootCssVars: true,
      syncBeerCssTop: true,
      legacyHeightCssVar: "--legacy-tb-h",
      rootElement: fakeRoot,
    });

    expect(store.get(TITLEBAR_HEIGHT_CSS_VAR)).toBe("2.25rem");
    expect(store.get(SAFE_TOP_CSS_VAR)).toBe(
      "max(env(safe-area-inset-top, 0px), var(--ank-titlebar-height, 0px))",
    );
    expect(store.get("--top")).toBe("var(--ank-safe-top)");
    expect(store.get("--legacy-tb-h")).toBe("2.25rem");

    resetTitlebarRootCssVars({
      syncRootCssVars: true,
      syncBeerCssTop: true,
      legacyHeightCssVar: "--legacy-tb-h",
      rootElement: fakeRoot,
    });

    expect(store.get(TITLEBAR_HEIGHT_CSS_VAR)).toBe("0px");
    expect(store.get("--top")).toBeUndefined();
    expect(store.get("--legacy-tb-h")).toBe("0px");
  });
});
