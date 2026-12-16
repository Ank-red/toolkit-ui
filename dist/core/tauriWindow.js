import { getCurrentWindow } from "@tauri-apps/api/window";
import { isTauriRuntime } from "./runtimeEnv.js";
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
      } catch {}
    },
    async toggleMaximize() {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().toggleMaximize();
      } catch {}
    },
    async close() {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().close();
      } catch {}
    },
    async startDragging() {
      if (!isTauriRuntime()) {
        return;
      }
      try {
        await getCurrentWindow().startDragging();
      } catch {}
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
