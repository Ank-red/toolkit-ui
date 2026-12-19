/**
 * Tauri v2 ウィンドウ制御（最小化・最大化・閉じる・ドラッグ）の安全アダプタ
 */
import { getCurrentWindow } from "@tauri-apps/api/window";
import { isTauriRuntime } from "./runtimeEnv.ts";
import type { TitlebarWindowAdapter } from "./types.ts";

/**
 * Tauri v2 の現在ウィンドウを操作する TitlebarWindowAdapter を生成する
 * 非 Tauri 環境（通常ブラウザ・PWA 等）では全メソッドが安全な no-op として動作する
 */
export function createTauriWindowAdapter(): TitlebarWindowAdapter {
  return {
    isSupported(): boolean {
      return isTauriRuntime();
    },

    async isMaximized(): Promise<boolean> {
      if (!isTauriRuntime()) {
        return false;
      }
      try {
        return await getCurrentWindow().isMaximized();
      } catch {
        return false;
      }
    },

    async minimize(): Promise<void> {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().minimize();
      } catch {
        // ウィンドウ破棄直後などのエラーは無視
      }
    },

    async toggleMaximize(): Promise<void> {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().toggleMaximize();
      } catch {
        // ウィンドウ破棄直後などのエラーは無視
      }
    },

    async close(): Promise<void> {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().close();
      } catch {
        // ウィンドウ破棄直後などのエラーは無視
      }
    },

    async startDragging(): Promise<void> {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().startDragging();
      } catch {
        // ウィンドウ破棄直後などのエラーは無視
      }
    },

    async onResized(handler: () => void): Promise<() => void> {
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
