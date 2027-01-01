import type { TitlebarWindowAdapter } from "./types.js";
/**
 * Tauri v2 の現在ウィンドウを操作する TitlebarWindowAdapter を生成する 非 Tauri 環境（通常ブラウザ・PWA
 * 等）では全メソッドが安全な no-op として動作する
 *
 * @deprecated 後継の `aquarim/tauri` (`createTauriWindowAdapter`) へ移行してください。
 */
export declare function createTauriWindowAdapter(): TitlebarWindowAdapter;
