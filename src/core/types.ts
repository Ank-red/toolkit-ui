/**
 * アプリ全体のカラーテーマ指定モード
 */
export type ThemeMode = "light" | "dark" | "system";

/**
 * システム設定を解決した後の実効カラーモード
 */
export type ResolvedColorMode = "light" | "dark";

/**
 * 実行時プラットフォーム種別
 */
export type RuntimePlatform =
  "tauri" | "pwa-wco" | "pwa-standalone" | "browser";

/**
 * タイトルバーの表示条件モード
 */
export type TitlebarVisibility = "auto" | "always" | "tauri-only" | "wco-only";

/**
 * タイトルバーの配置モード
 */
export type TitlebarPosition = "fixed" | "sticky" | "static";

/**
 * タイトル文字列の配置位置
 */
export type TitlebarAlign = "center" | "left";

/**
 * バッジおよびアクションのトーン種別（BeerCSS 標準色トークンへ対応）
 */
export type TitlebarTone =
  "neutral" | "primary" | "secondary" | "tertiary" | "error" | "warning";

/**
 * キャプション 3 ボタン（最小化・最大化・閉じる）の表示制御
 */
export type CaptionControlsVisibility = "auto" | "always" | "never";

/**
 * タイトルバー内ドロップダウンメニューの区切り線
 */
export interface TitlebarMenuSeparator {
  readonly kind: "separator";
  readonly id?: string;
}

/**
 * タイトルバー内ドロップダウンメニューの選択項目
 */
export interface TitlebarMenuItem {
  readonly kind?: "item";
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  /** メニュー右側に表示するショートカット表記ラベル（実際のキーバインド購読は利用側アプリで行う） */
  readonly shortcut?: string;
  readonly badge?: string;
  readonly selected?: boolean;
  readonly dot?: boolean;
  readonly disabled?: boolean;
  readonly onSelect?: () => void;
}

/**
 * タイトルバー内ドロップダウンメニュー要素（項目または区切り線）
 */
export type TitlebarMenuEntry = TitlebarMenuItem | TitlebarMenuSeparator;

/**
 * タイトルバー左側のドロップダウンメニュー定義
 */
export interface TitlebarMenu {
  readonly id: string;
  readonly label: string;
  readonly dot?: boolean;
  readonly disabled?: boolean;
  readonly items: readonly TitlebarMenuEntry[];
}

/**
 * タイトル付近に表示する汎用ステータスバッジ定義
 */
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

/**
 * タイトルバー右側に配置する汎用アクションボタン定義
 */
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

/**
 * デスクトップランタイム（Tauri 等）向けのウィンドウ操作アダプタ境界
 */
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

/**
 * 汎用アプリタイトルバーの設定オプション
 */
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
  /** :root の BeerCSS --top 変数を --ank-safe-top へ自動同期するか（既定: false） */
  readonly syncBeerCssTop?: boolean;
  /** 互換用に同じ高さを追加同期する CSS 変数名（例: "--app-titlebar-height"） */
  readonly legacyHeightCssVar?: string;
  /** PWA WCO の状態を手動で上書きするテスト・プレビュー用オプション */
  readonly forceWcoMode?: boolean;
  /** アクセシビリティ用の領域ラベル（既定: "アプリケーションタイトルバー"） */
  readonly ariaLabel?: string;
}

/**
 * mountTitlebar() のマウントオプション
 */
export interface MountTitlebarOptions extends TitlebarOptions {
  /** マウント先コンテナ（既定: document.body） */
  readonly target?: HTMLElement;
  /** 挿入位置アンカーノード（既定: target.firstChild で先頭へ挿入） */
  readonly anchor?: Node | null;
}

/**
 * mountTitlebar() が返す制御ハンドル
 */
export interface MountedTitlebar {
  /** オプションをリアクティブに部分更新する */
  update(next: Partial<TitlebarOptions>): void;
  /** タイトルバーをアンマウントし、リスナーおよび CSS 変数を解放する */
  destroy(): void;
}
