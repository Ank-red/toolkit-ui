import type { Component } from "svelte";
import type { MountedTitlebar, MountTitlebarOptions } from "./core/types.js";
import type {
  BarTitleProps,
  FieldDropdownProps,
  SettingsDialogProps,
  SettingsAboutPanelProps,
  SettingsUpdatePanelProps,
} from "./core/svelteComponentProps.js";

export type {
  BarTitleProps,
  FieldDropdownProps,
  SettingsDialogProps,
  SettingsAboutPanelProps,
  SettingsUpdatePanelProps,
};

/** Tauri / PWA Window Controls Overlay / 通常ブラウザ対応の汎用アプリタイトルバー */
export declare const BarTitle: Component<BarTitleProps>;

/** ダイアログ内クリップを回避するポータル対応の BeerCSS v5 カスタムドロップダウン */
export declare const FieldDropdown: Component<FieldDropdownProps>;

/** 単一 DOM 構造で PC 2 ペイン／モバイル 1 画面遷移を切り替える共通設定ダイアログ */
export declare const SettingsDialog: Component<SettingsDialogProps>;

/** アプリ名・バージョン・ライセンス・変更履歴を表示する共通ソフトウェア情報パネル */
export declare const SettingsAboutPanel: Component<SettingsAboutPanelProps>;

/** 安定版・プレリリース版・LTS 版の 3 チャンネルに対応した共通ソフトウェア更新パネル */
export declare const SettingsUpdatePanel: Component<SettingsUpdatePanelProps>;

export type { RunViewTransitionOptions } from "./core/viewTransition.js";
export declare function mountTitlebar(
  options: MountTitlebarOptions,
): MountedTitlebar;
export declare function runViewTransition(
  update: () => void,
  options?: RunViewTransitionOptions,
): void;
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.js";
export type {
  CaptionControlsVisibility,
  FieldDropdownOption,
  FieldDropdownValue,
  MountedTitlebar,
  MountTitlebarOptions,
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
