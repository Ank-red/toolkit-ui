import { getCurrentWindow } from "@tauri-apps/api/window";
import { isTauriRuntime } from "./runtimeEnv.js";
export function createTauriWindowAdapter() {
  const supported = isTauriRuntime();
  const isDev = Boolean(import.meta.env?.DEV);
  async function runWindowOp(label, op, fallback) {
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
    onResized: (handler) =>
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
