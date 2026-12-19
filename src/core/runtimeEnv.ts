/**
 * Tauri / PWA（Window Controls Overlay）/ OS プラットフォームの実行環境判定ヘルパー
 */
import type { RuntimePlatform } from "./types.ts";

/** Window Controls Overlay を持つ Navigator の最小構造 */
export interface WcoLikeNavigator {
  readonly windowControlsOverlay?: {
    readonly visible?: boolean;
    getTitlebarAreaRect?: () => DOMRect;
    addEventListener?: (type: "geometrychange", listener: () => void) => void;
    removeEventListener?: (
      type: "geometrychange",
      listener: () => void,
    ) => void;
  };
}

/** 環境判定で使用する Window の最小構造 */
export interface RuntimeLikeWindow {
  readonly __TAURI_INTERNALS__?: unknown;
  readonly navigator?: WcoLikeNavigator;
  readonly matchMedia?: (query: string) => { readonly matches: boolean };
}

/**
 * 現在の実行環境が Tauri デスクトップランタイムかどうかを判定する
 * @param win 判定対象の Window 互換オブジェクト（省略時は globalThis.window）
 */
export function isTauriRuntime(
  win: RuntimeLikeWindow | undefined = typeof window !== "undefined"
    ? (window as unknown as RuntimeLikeWindow)
    : undefined,
): boolean {
  return Boolean(
    win && "__TAURI_INTERNALS__" in win && win.__TAURI_INTERNALS__,
  );
}

/**
 * PWA の Window Controls Overlay（WCO）が現在有効表示中かどうかを判定する
 * @param nav 判定対象の Navigator 互換オブジェクト（省略時は globalThis.navigator）
 */
export function isWindowControlsOverlayActive(
  nav: WcoLikeNavigator | undefined = typeof navigator !== "undefined"
    ? (navigator as unknown as WcoLikeNavigator)
    : undefined,
): boolean {
  return Boolean(nav?.windowControlsOverlay?.visible);
}

/**
 * PWA のスタンドアロンまたは WCO 表示モードで動作しているかどうかを判定する
 * @param win 判定対象の Window 互換オブジェクト
 */
export function isStandaloneDisplayMode(
  win: RuntimeLikeWindow | undefined = typeof window !== "undefined"
    ? (window as unknown as RuntimeLikeWindow)
    : undefined,
): boolean {
  if (!win || typeof win.matchMedia !== "function") {
    return false;
  }
  return (
    win.matchMedia("(display-mode: window-controls-overlay)").matches ||
    win.matchMedia("(display-mode: standalone)").matches
  );
}

/**
 * 現在の実行プラットフォーム種別を判定する
 * @param win 判定対象の Window 互換オブジェクト
 */
export function detectRuntimePlatform(
  win: RuntimeLikeWindow | undefined = typeof window !== "undefined"
    ? (window as unknown as RuntimeLikeWindow)
    : undefined,
): RuntimePlatform {
  if (isTauriRuntime(win)) {
    return "tauri";
  }
  if (isWindowControlsOverlayActive(win?.navigator)) {
    return "pwa-wco";
  }
  if (isStandaloneDisplayMode(win)) {
    return "pwa-standalone";
  }
  return "browser";
}

/**
 * Window Controls Overlay の表示切替・領域変更（geometrychange）を監視する
 * @param onChange 状態変化時に呼ばれるコールバック（引数: 現在の visible 状態）
 * @param nav 監視対象の Navigator 互換オブジェクト
 * @returns 監視を解除するクリーンアップ関数
 */
export function observeWindowControlsOverlay(
  onChange: (visible: boolean) => void,
  nav: WcoLikeNavigator | undefined = typeof navigator !== "undefined"
    ? (navigator as unknown as WcoLikeNavigator)
    : undefined,
): () => void {
  const overlay = nav?.windowControlsOverlay;
  if (!overlay || typeof overlay.addEventListener !== "function") {
    return () => {};
  }

  const handleGeometryChange = (): void => {
    onChange(Boolean(overlay.visible));
  };

  overlay.addEventListener("geometrychange", handleGeometryChange);

  return () => {
    if (typeof overlay.removeEventListener === "function") {
      overlay.removeEventListener("geometrychange", handleGeometryChange);
    }
  };
}
