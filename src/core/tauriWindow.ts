/** Tauri v2 ウィンドウ制御（最小化・最大化・閉じる・ドラッグ）の安全アダプタ */
import { getCurrentWindow } from "@tauri-apps/api/window";
import { isTauriRuntime } from "./runtimeEnv.ts";
import type { TitlebarWindowAdapter } from "./types.ts";

/**
 * Tauri v2 の現在ウィンドウを操作する TitlebarWindowAdapter を生成する 非 Tauri 環境（通常ブラウザ・PWA
 * 等）では全メソッドが安全な no-op として動作する
 *
 * @deprecated 後継の `aquarim/tauri` (`createTauriWindowAdapter`) へ移行してください。
 */
export function createTauriWindowAdapter(): TitlebarWindowAdapter {
  const supported = isTauriRuntime();
  const isDev = Boolean(
    (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV,
  );

  async function runWindowOp<T>(
    label: string,
    op: () => Promise<T>,
    fallback: T,
  ): Promise<T> {
    if (!supported) {
      return fallback;
    }
    try {
      return await op();
    } catch (err) {
      if (isDev) {
        console.warn(`[toolkit-ui/tauri] ${label} に失敗しました:`, err);
      }
      return fallback;
    }
  }

  return {
    isSupported: () => supported,
    isMaximized: () =>
      runWindowOp("isMaximized", () => getCurrentWindow().isMaximized(), false),
    minimize: () =>
      runWindowOp("minimize", () => getCurrentWindow().minimize(), undefined),
    toggleMaximize: () =>
      runWindowOp(
        "toggleMaximize",
        () => getCurrentWindow().toggleMaximize(),
        undefined,
      ),
    close: () =>
      runWindowOp("close", () => getCurrentWindow().close(), undefined),
    startDragging: () =>
      runWindowOp(
        "startDragging",
        () => getCurrentWindow().startDragging(),
        undefined,
      ),
    onResized: (handler: () => void) =>
      runWindowOp(
        "onResized",
        () =>
          getCurrentWindow().onResized(() => {
            handler();
          }),
        () => {},
      ),
  };
}
