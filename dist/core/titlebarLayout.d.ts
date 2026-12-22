/**
 * カスタムタイトルバーの配置位置・キャプションボタン可視性の純粋レイアウト計算
 */
import type {
  CaptionControlsVisibility,
  TitlebarPosition,
  TitlebarTone,
  TitlebarVisibility,
} from "./types.js";
/** タイトルバー高さを公開する標準 CSS カスタムプロパティ名 */
export declare const TITLEBAR_HEIGHT_CSS_VAR = "--ank-titlebar-height";
/** タイトルバーとセーフエリアの上端最大値を公開する CSS カスタムプロパティ名 */
export declare const SAFE_TOP_CSS_VAR = "--ank-safe-top";
/** 既定のタイトルバー高さ */
export declare const DEFAULT_TITLEBAR_HEIGHT = "2.25rem";
/**
 * 現在の実行環境と表示モード設定からタイトルバーを描画すべきか判定する
 */
export declare function shouldRenderTitlebar(params: {
  readonly visibility: TitlebarVisibility;
  readonly isTauri: boolean;
  readonly isWcoActive: boolean;
}): boolean;
/**
 * ウィンドウ制御 3 ボタン（最小化・最大化/復元・閉じる）を表示すべきか判定する
 */
export declare function shouldShowCaptionButtons(params: {
  readonly showWindowControls: CaptionControlsVisibility;
  readonly isTauri: boolean;
  readonly hasAdapter: boolean;
  readonly isWcoActive: boolean;
}): boolean;
/**
 * :root へ設定する --ank-titlebar-height の CSS 値文字列を算出する
 */
export declare function computeTitlebarCssHeight(params: {
  readonly visible: boolean;
  readonly position: TitlebarPosition;
  readonly isWcoActive: boolean;
  readonly height?: string;
}): string;
/**
 * バージョン表記を "vX.Y.Z" 形式へ正規化する（空文字列の場合は空文字のまま返す）
 */
export declare function formatVersionLabel(version?: string): string;
/**
 * トーン種別を BeerCSS v5 標準クラス文字列へ変換する
 */
export declare function resolveToneChipClass(tone?: TitlebarTone): string;
/**
 * CSS 変数名が安全なカスタムプロパティ形式（`--*`）かどうかを検証する
 */
export declare function isValidCssVarName(name?: string): name is string;
/**
 * タイトルバーの配置モードが通常ドキュメントフロー配置（`"static"` または `"flow"`）かどうかを判定する
 */
export declare function isFlowTitlebarPosition(
  position: TitlebarPosition,
): boolean;
/**
 * ドキュメントルートへタイトルバー関連の CSS カスタムプロパティを同期する
 */
export declare function applyTitlebarRootCssVars(params: {
  readonly cssHeight: string;
  readonly syncRootCssVars: boolean;
  /** --ank-safe-top にタイトルバー高さを含めるかどうか（省略時は true、フロー配置での二重パディング抑止時は false） */
  readonly syncSafeTop?: boolean;
  readonly syncBeerCssTop: boolean;
  readonly legacyHeightCssVar?: string;
  readonly rootElement?: HTMLElement | null;
}): void;
/**
 * アンマウント時にタイトルバー関連の CSS カスタムプロパティを初期状態へ戻す
 */
export declare function resetTitlebarRootCssVars(params: {
  readonly syncRootCssVars: boolean;
  readonly syncBeerCssTop: boolean;
  readonly legacyHeightCssVar?: string;
  readonly rootElement?: HTMLElement | null;
}): void;
