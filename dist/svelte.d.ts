import type { Component, Snippet } from "svelte";
import type {
  SettingsCategoryItem,
  SettingsChangelogRelease,
  SettingsLicenseItem,
  TitlebarOptions,
} from "./core/types.js";

/** BarTitle コンポーネントが受け取る Props */
export interface BarTitleProps extends TitlebarOptions {
  readonly leading?: Snippet;
  readonly center?: Snippet;
  readonly trailing?: Snippet;
}

/** SettingsDialog コンポーネントが受け取る Props */
export interface SettingsDialogProps {
  /** ダイアログの開閉状態（双方向バインド対応、既定: `false`） */
  open?: boolean;
  /** 左ナビ（狭幅時は一覧画面）に表示するカテゴリ定義一覧 */
  readonly categories: readonly SettingsCategoryItem[];
  /** 現在選択中のカテゴリ ID（双方向バインド対応、未設定時は先頭カテゴリを自動選択） */
  activeCategoryId?: string;
  /** ダイアログ見出しタイトル（既定: `"設定"`） */
  readonly title?: string;
  /** ダイアログが閉じられた際の通知コールバック */
  readonly onClose?: () => void;
  /** 選択中カテゴリの内容を描画するスニペット */
  readonly panel: Snippet<[SettingsCategoryItem]>;
  /** ヘッダー右端（閉じるボタン左）に追加する任意アクションスニペット */
  readonly headerActions?: Snippet;
}

/** SettingsAboutPanel コンポーネントが受け取る Props */
export interface SettingsAboutPanelProps {
  /** アプリケーション表示名 */
  readonly appName: string;
  /** バージョン文字列（例: `"1.2.0"` または `"v1.2.0"`） */
  readonly version: string;
  /** アプリケーション概要説明 */
  readonly description?: string;
  /** ライセンス表記ラベル（例: `"MPL-2.0"`） */
  readonly license?: string;
  /** ライセンスリンク URL */
  readonly licenseUrl?: string;
  /** 著者・開発元名称 */
  readonly author?: string;
  /** 著者・開発元リンク URL */
  readonly authorUrl?: string;
  /** リポジトリ URL */
  readonly repositoryUrl?: string;
  /** リポジトリリンクの表示ラベル（既定: `"リポジトリ"`） */
  readonly repositoryLabel?: string;
  /** Material Symbols アイコン名（`iconSrc` 未指定時に表示） */
  readonly icon?: string;
  /** アプリアイコン画像 URL */
  readonly iconSrc?: string;
  /** アプリアイコン画像の代替テキスト（装飾用途では既定 `""`） */
  readonly iconAlt?: string;
  /** サードパーティ等のライセンス表記一覧 */
  readonly licenses?: readonly SettingsLicenseItem[];
  /** バージョン別の変更履歴一覧 */
  readonly changelog?: readonly SettingsChangelogRelease[];
  /** 変更履歴に `dev` カテゴリを含めるか（既定: `false`） */
  readonly includeDevCommits?: boolean;
  /** アップデート状態・更新ボタン領域を描画する任意スニペット */
  readonly updateSection?: Snippet;
}

/** Tauri / PWA Window Controls Overlay / 通常ブラウザ対応の汎用アプリタイトルバー */
export declare const BarTitle: Component<BarTitleProps>;

/** 単一 DOM 構造で PC 2 ペイン／モバイル 1 画面遷移を切り替える共通設定ダイアログ */
export declare const SettingsDialog: Component<SettingsDialogProps>;

/** アプリ名・バージョン・ライセンス・変更履歴を表示する共通ソフトウェア情報パネル */
export declare const SettingsAboutPanel: Component<SettingsAboutPanelProps>;

export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.js";
export type {
  CaptionControlsVisibility,
  ResolvedColorMode,
  RuntimePlatform,
  SettingsCategoryItem,
  SettingsChangelogRelease,
  SettingsLicenseItem,
  SettingsMobileView,
  ThemeMode,
  TitlebarAction,
  TitlebarAlign,
  TitlebarBadge,
  TitlebarMenu,
  TitlebarMenuEntry,
  TitlebarMenuItem,
  TitlebarMenuSeparator,
  TitlebarOptions,
  TitlebarPosition,
  TitlebarTone,
  TitlebarVisibility,
  TitlebarWindowAdapter,
} from "./core/types.js";
