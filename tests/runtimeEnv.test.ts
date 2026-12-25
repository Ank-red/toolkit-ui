import { describe, expect, test } from "bun:test";
import type {
  RuntimeLikeWindow,
  WcoLikeNavigator,
} from "../src/core/runtimeEnv.ts";
import {
  detectRuntimePlatform,
  isStandaloneDisplayMode,
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "../src/core/runtimeEnv.ts";

describe("runtimeEnv", () => {
  test("Tauri ランタイム判定", () => {
    expect(isTauriRuntime(undefined)).toBe(false);
    expect(isTauriRuntime({})).toBe(false);
    expect(isTauriRuntime({ __TAURI_INTERNALS__: undefined })).toBe(false);
    expect(isTauriRuntime({ __TAURI_INTERNALS__: { invoke: () => {} } })).toBe(
      true,
    );
  });

  test("PWA Window Controls Overlay 判定", () => {
    expect(isWindowControlsOverlayActive(undefined)).toBe(false);
    expect(isWindowControlsOverlayActive({})).toBe(false);
    expect(
      isWindowControlsOverlayActive({
        windowControlsOverlay: { visible: false },
      }),
    ).toBe(false);
    expect(
      isWindowControlsOverlayActive({
        windowControlsOverlay: { visible: true },
      }),
    ).toBe(true);
  });

  test("スタンドアロン表示モード判定", () => {
    const standaloneWin: RuntimeLikeWindow = {
      matchMedia: (query) => ({
        matches: query === "(display-mode: standalone)",
      }),
    };
    const browserWin: RuntimeLikeWindow = {
      matchMedia: () => ({ matches: false }),
    };
    expect(isStandaloneDisplayMode(standaloneWin)).toBe(true);
    expect(isStandaloneDisplayMode(browserWin)).toBe(false);
    expect(isStandaloneDisplayMode(undefined)).toBe(false);
  });

  test("プラットフォーム種別の優先順位判定", () => {
    expect(
      detectRuntimePlatform({
        __TAURI_INTERNALS__: {},
        navigator: { windowControlsOverlay: { visible: true } },
      }),
    ).toBe("tauri");

    expect(
      detectRuntimePlatform({
        navigator: { windowControlsOverlay: { visible: true } },
      }),
    ).toBe("pwa-wco");

    expect(
      detectRuntimePlatform({
        navigator: { windowControlsOverlay: { visible: false } },
        matchMedia: (query) => ({
          matches: query === "(display-mode: standalone)",
        }),
      }),
    ).toBe("pwa-standalone");

    expect(
      detectRuntimePlatform({
        matchMedia: () => ({ matches: false }),
      }),
    ).toBe("browser");
  });

  test("WCO geometrychange 監視の登録と解除", () => {
    const listeners = new Set<() => void>();
    let visible = false;
    let removed = false;

    const nav: WcoLikeNavigator = {
      windowControlsOverlay: {
        get visible() {
          return visible;
        },
        addEventListener(_type, cb) {
          listeners.add(cb);
        },
        removeEventListener(_type, cb) {
          if (listeners.delete(cb)) {
            removed = true;
          }
        },
      },
    };

    const events: boolean[] = [];
    const cleanup = observeWindowControlsOverlay((v) => events.push(v), nav);

    visible = true;
    for (const cb of listeners) {
      cb();
    }
    visible = false;
    for (const cb of listeners) {
      cb();
    }

    expect(events).toEqual([true, false]);

    cleanup();
    expect(removed).toBe(true);
    expect(listeners.size).toBe(0);
  });
});
