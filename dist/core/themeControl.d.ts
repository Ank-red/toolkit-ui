/**
 * カラーモード（light / dark / auto）の保存・OS 追従・BeerCSS クラス適用コントローラ
 */
import type { ResolvedColorMode, ThemeMode } from "./types.js";
/** ThemeController の既定 localStorage キー */
export declare const DEFAULT_THEME_STORAGE_KEY = "ankred_toolkit_ui_theme_mode";
/** ThemeController の設定オプション */
export interface ThemeControllerOptions {
  /** 永続化に使用する localStorage キー */
  readonly storageKey?: string;
  /** 未保存時の既定モード（既定: "system"） */
  readonly defaultMode?: ThemeMode;
  /** "system" モードをサイクルに含めるかどうか（既定: true） */
  readonly allowSystem?: boolean;
}
/**
 * 指定モードが有効な ThemeMode かどうかを検証する
 */
export declare function isValidThemeMode(value: unknown): value is ThemeMode;
/**
 * 永続化値や旧形式のテーマ指定（旧 `"auto"` 等）を安全な ThemeMode へ正規化する
 * @param raw 入力値（文字列以外や未定義も許容）
 * @param fallback 無効値だった場合のフォールバック（既定: `"system"`）
 */
export declare function normalizeThemeMode(
  raw: unknown,
  fallback?: ThemeMode,
): ThemeMode;
/**
 * ThemeMode とシステム設定から実効カラーモードを解決する
 * @param mode 現在のテーマモード
 * @param systemPrefersDark OS / ブラウザがダークモード優先かどうか
 */
export declare function resolveColorMode(
  mode: ThemeMode,
  systemPrefersDark: boolean,
): ResolvedColorMode;
/**
 * 次のテーマモードへ進める（2 値トグルまたは 3 値サイクル）
 * @param current 現在のテーマモード
 * @param allowSystem "system" を含めるかどうか
 */
export declare function getNextThemeMode(
  current: ThemeMode,
  allowSystem?: boolean,
): ThemeMode;
/**
 * テーマモードに対応する Material Symbols アイコン名を返す
 */
export declare function getThemeModeIcon(mode: ThemeMode): string;
/**
 * テーマモードに対応する日本語ラベルを返す
 */
export declare function getThemeModeLabel(mode: ThemeMode): string;
/**
 * BeerCSS v5 のカラーモード（light / dark）をドキュメントへ反映する
 */
export declare function applyBeerCssColorMode(
  resolved: ResolvedColorMode,
): void;
/**
 * BeerCSS v5 のアクセントカラーを反映する
 * @param hexColor `#RRGGBB` 形式のカラー文字列
 */
export declare function applyBeerCssThemeColor(hexColor: string): void;
/**
 * BeerCSS v5 標準テーマの復元・永続化・システム追従を一元管理するクラス
 */
export declare class ThemeController {
  private readonly storageKey;
  private readonly defaultMode;
  private readonly allowSystem;
  private currentMode;
  constructor(options?: ThemeControllerOptions);
  /** 現在のテーマモード */
  get mode(): ThemeMode;
  /** 実効カラーモード（light / dark） */
  get resolved(): ResolvedColorMode;
  /**
   * localStorage から設定を復元して DOM へ適用する
   */
  restore(): ThemeMode;
  /**
   * テーマモードを変更し、永続化と DOM 反映を行う
   */
  setMode(mode: ThemeMode): ResolvedColorMode;
  /**
   * 次のテーマモードへ切り替える
   */
  cycle(): {
    mode: ThemeMode;
    resolved: ResolvedColorMode;
  };
  /**
   * システムテーマ変更の監視を開始し、解除関数を返す
   */
  observeSystemTheme(
    onChange?: (mode: ThemeMode, resolved: ResolvedColorMode) => void,
  ): () => void;
  private getSystemPrefersDark;
}
