/**
 * 現在の実行環境が Tauri デスクトップランタイムかどうかを判定する
 * @param win 判定対象の Window 互換オブジェクト（省略時は globalThis.window）
 */
export function isTauriRuntime(
  win = typeof window !== "undefined" ? window : undefined,
) {
  return Boolean(
    win && "__TAURI_INTERNALS__" in win && win.__TAURI_INTERNALS__,
  );
}
/**
 * PWA の Window Controls Overlay（WCO）が現在有効表示中かどうかを判定する
 * @param nav 判定対象の Navigator 互換オブジェクト（省略時は globalThis.navigator）
 */
export function isWindowControlsOverlayActive(
  nav = typeof navigator !== "undefined" ? navigator : undefined,
) {
  return Boolean(nav?.windowControlsOverlay?.visible);
}
/**
 * PWA のスタンドアロンまたは WCO 表示モードで動作しているかどうかを判定する
 * @param win 判定対象の Window 互換オブジェクト
 */
export function isStandaloneDisplayMode(
  win = typeof window !== "undefined" ? window : undefined,
) {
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
  win = typeof window !== "undefined" ? window : undefined,
) {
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
  onChange,
  nav = typeof navigator !== "undefined" ? navigator : undefined,
) {
  const overlay = nav?.windowControlsOverlay;
  if (!overlay || typeof overlay.addEventListener !== "function") {
    return () => {};
  }
  const handleGeometryChange = () => {
    onChange(Boolean(overlay.visible));
  };
  overlay.addEventListener("geometrychange", handleGeometryChange);
  return () => {
    if (typeof overlay.removeEventListener === "function") {
      overlay.removeEventListener("geometrychange", handleGeometryChange);
    }
  };
}
