import type { Snippet } from "svelte";
import type { TitlebarOptions } from "./core/types.ts";

/** BarTitle コンポーネントが受け取る Props */
export interface BarTitleProps extends TitlebarOptions {
  readonly leading?: Snippet;
  readonly center?: Snippet;
  readonly trailing?: Snippet;
}

export { default as BarTitle } from "./components/BarTitle.svelte";
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.ts";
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
} from "./core/types.ts";
