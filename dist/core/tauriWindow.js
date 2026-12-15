import { getCurrentWindow } from "@tauri-apps/api/window";
import { isTauriRuntime } from "./runtimeEnv.js";
/**
 * Tauri v2 の現在ウィンドウを操作する TitlebarWindowAdapter を生成する
 * 非 Tauri 環境（通常ブラウザ・PWA 等）では全メソッドが安全な no-op として動作する
 */
export function createTauriWindowAdapter() {
  return {
    isSupported() {
      return isTauriRuntime();
    },
    async isMaximized() {
      if (!isTauriRuntime()) {
        return false;
      }
      try {
        return await getCurrentWindow().isMaximized();
      } catch {
        return false;
      }
    },
    async minimize() {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().minimize();
      } catch {
        // ウィンドウ破棄直後などのエラーは無視
      }
    },
    async toggleMaximize() {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().toggleMaximize();
      } catch {
        // ウィンドウ破棄直後などのエラーは無視
      }
    },
    async close() {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().close();
      } catch {
        // ウィンドウ破棄直後などのエラーは無視
      }
    },
    async startDragging() {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().startDragging();
      } catch {
        // ウィンドウ破棄直後などのエラーは無視
      }
    },
    async onResized(handler) {
      if (!isTauriRuntime()) {
        return () => {};
      }
      try {
        return await getCurrentWindow().onResized(() => {
          handler();
        });
      } catch {
        return () => {};
      }
    },
  };
}
