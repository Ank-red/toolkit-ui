import type { Component, Snippet } from "svelte";
import type { TitlebarOptions } from "./core/types.js";

/** BarTitle コンポーネントが受け取る Props */
export interface BarTitleProps extends TitlebarOptions {
  readonly leading?: Snippet;
  readonly center?: Snippet;
  readonly trailing?: Snippet;
}

/** Tauri / PWA Window Controls Overlay / 通常ブラウザ対応の汎用アプリタイトルバー */
export declare const BarTitle: Component<BarTitleProps>;

export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.js";
export type {
  CaptionControlsVisibility,
  ResolvedColorMode,
  RuntimePlatform,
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
