/**
 * カラーモード（light / dark / auto）の保存・OS 追従・BeerCSS クラス適用コントローラ
 */
import type { ResolvedColorMode, ThemeMode } from "./types.ts";

/** ThemeController の既定 localStorage キー */
export const DEFAULT_THEME_STORAGE_KEY = "ankred_toolkit_ui_theme_mode";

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
export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

/**
 * 永続化値や旧形式のテーマ指定（旧 `"auto"` 等）を安全な ThemeMode へ正規化する
 * @param raw 入力値（文字列以外や未定義も許容）
 * @param fallback 無効値だった場合のフォールバック（既定: `"system"`）
 */
export function normalizeThemeMode(
  raw: unknown,
  fallback: ThemeMode = "system",
): ThemeMode {
  if (raw === "auto" || raw === "system") {
    return "system";
  }
  if (raw === "light" || raw === "dark") {
    return raw;
  }
  return fallback;
}

/**
 * ThemeMode とシステム設定から実効カラーモードを解決する
 * @param mode 現在のテーマモード
 * @param systemPrefersDark OS / ブラウザがダークモード優先かどうか
 */
export function resolveColorMode(
  mode: ThemeMode,
  systemPrefersDark: boolean,
): ResolvedColorMode {
  if (mode === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return mode;
}

/**
 * 次のテーマモードへ進める（2 値トグルまたは 3 値サイクル）
 * @param current 現在のテーマモード
 * @param allowSystem "system" を含めるかどうか
 */
export function getNextThemeMode(
  current: ThemeMode,
  allowSystem: boolean = true,
): ThemeMode {
  if (!allowSystem) {
    return current === "dark" ? "light" : "dark";
  }
  switch (current) {
    case "light":
      return "dark";
    case "dark":
      return "system";
    case "system":
      return "light";
  }
}

/**
 * テーマモードに対応する Material Symbols アイコン名を返す
 */
export function getThemeModeIcon(mode: ThemeMode): string {
  switch (mode) {
    case "light":
      return "light_mode";
    case "dark":
      return "dark_mode";
    case "system":
      return "brightness_auto";
  }
}

/**
 * テーマモードに対応する日本語ラベルを返す
 */
export function getThemeModeLabel(mode: ThemeMode): string {
  switch (mode) {
    case "light":
      return "ライト";
    case "dark":
      return "ダーク";
    case "system":
      return "システム連動";
  }
}

/**
 * BeerCSS v5 のカラーモード（light / dark）をドキュメントへ反映する
 */
export function applyBeerCssColorMode(resolved: ResolvedColorMode): void {
  if (typeof ui === "function") {
    void ui("mode", resolved);
  }
  if (typeof document !== "undefined" && document.body) {
    document.body.classList.toggle("dark", resolved === "dark");
    document.body.classList.toggle("light", resolved === "light");
  }
}

/**
 * BeerCSS v5 のアクセントカラーを反映する
 * @param hexColor `#RRGGBB` 形式のカラー文字列
 */
export function applyBeerCssThemeColor(hexColor: string): void {
  const trimmed = hexColor.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return;
  }
  if (typeof ui === "function") {
    void ui("theme", trimmed);
  }
}

/**
 * BeerCSS v5 標準テーマの復元・永続化・システム追従を一元管理するクラス
 */
export class ThemeController {
  private readonly storageKey: string;
  private readonly defaultMode: ThemeMode;
  private readonly allowSystem: boolean;
  private currentMode: ThemeMode;

  constructor(options: ThemeControllerOptions = {}) {
    this.storageKey = options.storageKey ?? DEFAULT_THEME_STORAGE_KEY;
    this.allowSystem = options.allowSystem ?? true;
    const requestedDefault =
      options.defaultMode ?? (this.allowSystem ? "system" : "dark");
    this.defaultMode =
      !this.allowSystem && requestedDefault === "system"
        ? "dark"
        : requestedDefault;
    this.currentMode = this.defaultMode;
  }

  /** 現在のテーマモード */
  get mode(): ThemeMode {
    return this.currentMode;
  }

  /** 実効カラーモード（light / dark） */
  get resolved(): ResolvedColorMode {
    return resolveColorMode(this.currentMode, this.getSystemPrefersDark());
  }

  /**
   * localStorage から設定を復元して DOM へ適用する
   */
  restore(): ThemeMode {
    try {
      const saved =
        typeof localStorage !== "undefined"
          ? localStorage.getItem(this.storageKey)
          : null;
      if (isValidThemeMode(saved)) {
        this.currentMode =
          !this.allowSystem && saved === "system" ? this.defaultMode : saved;
      }
    } catch {
      // ストレージ利用不可時は既定値を使用
    }
    applyBeerCssColorMode(this.resolved);
    return this.currentMode;
  }

  /**
   * テーマモードを変更し、永続化と DOM 反映を行う
   */
  setMode(mode: ThemeMode): ResolvedColorMode {
    const normalized =
      !this.allowSystem && mode === "system" ? this.defaultMode : mode;
    this.currentMode = normalized;
    const nextResolved = this.resolved;
    applyBeerCssColorMode(nextResolved);
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(this.storageKey, normalized);
      }
    } catch {
      // ストレージ書き込み不可時は無視
    }
    return nextResolved;
  }

  /**
   * 次のテーマモードへ切り替える
   */
  cycle(): { mode: ThemeMode; resolved: ResolvedColorMode } {
    const nextMode = getNextThemeMode(this.currentMode, this.allowSystem);
    const resolved = this.setMode(nextMode);
    return { mode: nextMode, resolved };
  }

  /**
   * システムテーマ変更の監視を開始し、解除関数を返す
   */
  observeSystemTheme(
    onChange?: (mode: ThemeMode, resolved: ResolvedColorMode) => void,
  ): () => void {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return () => {};
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (): void => {
      if (this.currentMode !== "system") {
        return;
      }
      const nextResolved = this.resolved;
      applyBeerCssColorMode(nextResolved);
      onChange?.(this.currentMode, nextResolved);
    };
    media.addEventListener("change", listener);
    return () => {
      media.removeEventListener("change", listener);
    };
  }

  private getSystemPrefersDark(): boolean {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return false;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
}
