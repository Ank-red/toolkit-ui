import type { ChangelogCommitInput } from "./changelogGroup.ts";

/** アプリ全体のカラーテーマ指定モード */
export type ThemeMode = "light" | "dark" | "system";

/** システム設定を解決した後の実効カラーモード */
export type ResolvedColorMode = "light" | "dark";

/** 実行時プラットフォーム種別 */
export type RuntimePlatform =
  "tauri" | "pwa-wco" | "pwa-standalone" | "browser";

/** タイトルバーの表示条件モード */
export type TitlebarVisibility = "auto" | "always" | "tauri-only" | "wco-only";

/**
 * タイトルバーの配置モード
 *
 * `"static"` / `"flow"` 指定時はドキュメントフロー上端へフル幅配置し、固定オーバーレイを避ける。
 */
export type TitlebarPosition = "fixed" | "sticky" | "static" | "flow";

/** タイトル文字列の配置位置 */
export type TitlebarAlign = "center" | "left";

/** バッジおよびアクションのトーン種別（BeerCSS 標準色トークンへ対応） */
export type TitlebarTone =
  "neutral" | "primary" | "secondary" | "tertiary" | "error" | "warning";

/** キャプション 3 ボタン（最小化・最大化・閉じる）の表示制御 */
export type CaptionControlsVisibility = "auto" | "always" | "never";

/** タイトルバー内ドロップダウンメニューの区切り線 */
export interface TitlebarMenuSeparator {
  readonly kind: "separator";
  readonly id?: string;
}

/** タイトルバー内ドロップダウンメニューの選択項目 */
export interface TitlebarMenuItem {
  readonly kind?: "item";
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  /** メニュー右側に表示するショートカット表記ラベル（`enableShortcuts: true` 時は自動購読にも対応） */
  readonly shortcut?: string;
  readonly badge?: string;
  readonly selected?: boolean;
  readonly dot?: boolean;
  readonly disabled?: boolean;
  readonly onSelect?: () => void;
}

/** タイトルバー内ドロップダウンメニュー要素（項目または区切り線） */
export type TitlebarMenuEntry = TitlebarMenuItem | TitlebarMenuSeparator;

/** タイトルバー左側のドロップダウンメニュー定義 */
export interface TitlebarMenu {
  readonly id: string;
  readonly label: string;
  readonly dot?: boolean;
  readonly disabled?: boolean;
  readonly items: readonly TitlebarMenuEntry[];
}

/** タイトル付近に表示する汎用ステータスバッジ定義 */
export interface TitlebarBadge {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly dot?: boolean;
  readonly tone?: TitlebarTone;
  readonly title?: string;
  readonly ariaLabel?: string;
  readonly onClick?: () => void;
}

/** タイトルバー右側に配置する汎用アクションボタン定義 */
export interface TitlebarAction {
  readonly id: string;
  readonly label?: string;
  readonly icon?: string;
  readonly title?: string;
  readonly ariaLabel?: string;
  readonly active?: boolean;
  readonly disabled?: boolean;
  readonly badge?: string;
  readonly tone?: TitlebarTone;
  readonly variant?: "icon" | "chip";
  readonly onClick: () => void;
}

/** デスクトップランタイム（Tauri 等）向けのウィンドウ操作アダプタ境界 */
export interface TitlebarWindowAdapter {
  /** 現在の実行環境でネイティブウィンドウ操作が利用可能かどうか */
  isSupported(): boolean;
  /** ウィンドウが現在最大化状態かどうかを取得する */
  isMaximized(): Promise<boolean>;
  /** ウィンドウを最小化する */
  minimize(): Promise<void>;
  /** ウィンドウの最大化と元に戻すを切り替える */
  toggleMaximize(): Promise<void>;
  /** ウィンドウを閉じる */
  close(): Promise<void>;
  /** ウィンドウドラッグ移動を開始する */
  startDragging(): Promise<void>;
  /** ウィンドウリサイズ監視を開始し、解除関数を返す */
  onResized(handler: () => void): Promise<() => void>;
}

/** 汎用アプリタイトルバーの設定オプション */
export interface TitlebarOptions {
  /** アプリ表示タイトル */
  readonly title: string;
  /** バージョン文字列（例: "1.0.0" または "v1.0.0"） */
  readonly version?: string;
  /** タイトル末尾へ補足表示するサブタイトル（例: 編集中のファイル名） */
  readonly subtitle?: string;
  /** Material Symbols アイコン名（iconSrc 未指定時に表示） */
  readonly icon?: string;
  /** ブランド画像 URL（SVG / PNG 等） */
  readonly iconSrc?: string;
  /** ブランド画像の代替テキスト（装飾用途では既定 ""） */
  readonly iconAlt?: string;
  /** タイトルの配置位置（既定: "center"） */
  readonly titleAlign?: TitlebarAlign;
  /** 表示条件モード（既定: "auto"） */
  readonly visibility?: TitlebarVisibility;
  /** CSS 配置モード（既定: "fixed"） */
  readonly position?: TitlebarPosition;
  /** タイトルバー基準高さ（既定: "2.25rem"） */
  readonly height?: string;
  /** BeerCSS サーフェスクラス（既定: "surface-container-low"） */
  readonly surfaceClass?: string;
  /** 左側ドロップダウンメニュー配列 */
  readonly menus?: readonly TitlebarMenu[];
  /**
   * メニュー項目の `shortcut`（例: `"Ctrl+S"`, `"Ctrl+,"`）をグローバルキー操作として自動購読するか（既定:
   * `false`）
   */
  readonly enableShortcuts?: boolean;
  /** タイトル横に表示する汎用ステータスバッジ配列 */
  readonly badges?: readonly TitlebarBadge[];
  /** 右側に表示する汎用アクションボタン配列 */
  readonly actions?: readonly TitlebarAction[];
  /** 右側にテーマ切替ボタンを標準表示するかどうか（既定: false） */
  readonly showThemeToggle?: boolean;
  /** 外部制御するテーマモード（指定時は内蔵テーマ状態の代わりに使用） */
  readonly themeMode?: ThemeMode;
  /** 内蔵テーマ切替で "system" を含めるかどうか（既定: true） */
  readonly allowSystemTheme?: boolean;
  /** 内蔵テーマ永続化用の localStorage キー */
  readonly themeStorageKey?: string;
  /** テーマ切替ボタン押下時の外部ハンドラ（指定時は内蔵切替を委譲） */
  readonly onToggleTheme?: () => void;
  /** 内蔵テーマ変更時の通知コールバック */
  readonly onThemeChange?: (
    mode: ThemeMode,
    resolved: ResolvedColorMode,
  ) => void;
  /** Tauri 等のネイティブウィンドウ操作アダプタ */
  readonly windowAdapter?: TitlebarWindowAdapter | null;
  /** キャプション 3 ボタンの表示制御（既定: "auto"） */
  readonly showWindowControls?: CaptionControlsVisibility;
  /** :root の --ank-titlebar-height / --ank-safe-top を自動同期するか（既定: true） */
  readonly syncRootCssVars?: boolean;
  /**
   * :root の --ank-safe-top へタイトルバー高さを反映するか（既定: "fixed" / "sticky" 時のみ
   * true、"static" / "flow" 時は二重パディング防止のため false）
   */
  readonly syncSafeTop?: boolean;
  /** :root の BeerCSS --top 変数を --ank-safe-top へ自動同期するか（既定: false） */
  readonly syncBeerCssTop?: boolean;
  /** 互換用に同じ高さを追加同期する CSS 変数名（例: "--app-titlebar-height"） */
  readonly legacyHeightCssVar?: string;
  /** PWA WCO の状態を手動で上書きするテスト・プレビュー用オプション */
  readonly forceWcoMode?: boolean;
  /** アクセシビリティ用の領域ラベル（既定: "アプリケーションタイトルバー"） */
  readonly ariaLabel?: string;
}

/** MountTitlebar() のマウントオプション */
export interface MountTitlebarOptions extends TitlebarOptions {
  /** マウント先コンテナ（既定: document.body） */
  readonly target?: HTMLElement;
  /** 挿入位置アンカーノード（既定: target.firstChild で先頭へ挿入） */
  readonly anchor?: Node | null;
}

/** MountTitlebar() が返す制御ハンドル */
export interface MountedTitlebar {
  /** オプションをリアクティブに部分更新する */
  update(next: Partial<TitlebarOptions>): void;
  /** タイトルバーをアンマウントし、リスナーおよび CSS 変数を解放する */
  destroy(): void;
}

/** 汎用モーダルダイアログの幅サイズプリセット */
export type DialogSize = "sm" | "md" | "lg" | "xl";

/** 設定ダイアログの狭幅（モバイル）表示時の遷移ステップ */
export type SettingsMobileView = "categories" | "detail";

/** 共通設定ダイアログのカテゴリ項目定義 */
export interface SettingsCategoryItem {
  /** カテゴリ識別子（一意） */
  readonly id: string;
  /** カテゴリ表示ラベル */
  readonly label: string;
  /** Material Symbols アイコン名 */
  readonly icon: string;
  /** カテゴリの補足説明文（省略可） */
  readonly description?: string;
}

/** ソフトウェア情報パネルに表示するサードパーティ等のライセンス表記項目 */
export interface SettingsLicenseItem {
  /** ソフトウェア・ライブラリ名 */
  readonly name: string;
  /** SPDX ライセンス識別子または名称（例: "MPL-2.0", "MIT"） */
  readonly license: string;
  /** バージョン表記（省略可） */
  readonly version?: string;
  /** 著作権表記（省略可） */
  readonly copyright?: string;
  /** ライセンス全文または配布元 URL（省略可、`https:` / `http:` / `mailto:` のみ許可） */
  readonly url?: string;
}

/**
 * ソフトウェア情報パネルに表示するバージョン別の変更履歴データ
 *
 * `groupChangelogCommits()` と互換性のあるコミット配列を受け取る。
 */
export interface SettingsChangelogRelease<
  T extends ChangelogCommitInput = ChangelogCommitInput,
> {
  /** バージョン文字列（例: "1.2.0" または "v1.2.0"） */
  readonly version: string;
  /** リリース日文字列（例: "2026-12-22"、省略可） */
  readonly date?: string;
  /** 該当リリースのコミット一覧 */
  readonly commits: readonly T[];
}

/** `FieldDropdown` で選択可能なプリミティブ値型 */
export type FieldDropdownValue = string | number;

/** `FieldDropdown` の選択肢項目定義 */
export interface FieldDropdownOption<
  T extends FieldDropdownValue = FieldDropdownValue,
> {
  /** 選択時にバインドされる値 */
  readonly value: T;
  /** 表示ラベル文字列 */
  readonly label: string;
  /** 個別に選択不可とする場合は `true` */
  readonly disabled?: boolean;
}
