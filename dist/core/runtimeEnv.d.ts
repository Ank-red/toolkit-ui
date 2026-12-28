/** Tauri / PWA（Window Controls Overlay）/ OS プラットフォームの実行環境判定ヘルパー */
import type { RuntimePlatform } from "./types.js";
/** Window Controls Overlay を持つ Navigator の最小構造 */
export interface WcoLikeNavigator {
  readonly userAgent?: string;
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
  readonly matchMedia?: (query: string) => {
    readonly matches: boolean;
  };
}
/**
 * 現在の実行環境が Tauri デスクトップランタイムかどうかを判定する
 *
 * @param win 判定対象の Window 互換オブジェクト（省略時は globalThis.window）
 */
export declare function isTauriRuntime(
  win?: RuntimeLikeWindow | undefined,
): boolean;
/**
 * PWA の Window Controls Overlay（WCO）が現在有効表示中かどうかを判定する
 *
 * @param nav 判定対象の Navigator 互換オブジェクト（省略時は globalThis.navigator）
 */
export declare function isWindowControlsOverlayActive(
  nav?: WcoLikeNavigator | undefined,
): boolean;
/**
 * PWA のスタンドアロンまたは WCO 表示モードで動作しているかどうかを判定する
 *
 * @param win 判定対象の Window 互換オブジェクト
 */
export declare function isStandaloneDisplayMode(
  win?: RuntimeLikeWindow | undefined,
): boolean;
/**
 * 現在の実行プラットフォーム種別を判定する
 *
 * @param win 判定対象の Window 互換オブジェクト
 */
export declare function detectRuntimePlatform(
  win?: RuntimeLikeWindow | undefined,
): RuntimePlatform;
/**
 * Window Controls Overlay の表示切替・領域変更（geometrychange）を監視する
 *
 * @param onChange 状態変化時に呼ばれるコールバック（引数: 現在の visible 状態）
 * @param nav 監視対象の Navigator 互換オブジェクト
 * @returns 監視を解除するクリーンアップ関数
 */
export declare function observeWindowControlsOverlay(
  onChange: (visible: boolean) => void,
  nav?: WcoLikeNavigator | undefined,
): () => void;
