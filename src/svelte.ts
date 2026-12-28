import { flushSync } from "svelte";
import type { RunViewTransitionOptions } from "./core/viewTransition.ts";
import { runViewTransition as runCoreViewTransition } from "./core/viewTransition.ts";

export type {
  BarTitleProps,
  FieldDropdownProps,
  SettingsAboutPanelProps,
  SettingsDialogProps,
  SettingsUpdatePanelProps,
} from "./core/svelteComponentProps.ts";
export { default as BarTitle } from "./components/BarTitle.svelte";
export { default as FieldDropdown } from "./components/FieldDropdown.svelte";
export { default as SettingsAboutPanel } from "./components/SettingsAboutPanel.svelte";
export { default as SettingsDialog } from "./components/SettingsDialog.svelte";
export { default as SettingsUpdatePanel } from "./components/SettingsUpdatePanel.svelte";
export type { RunViewTransitionOptions };
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.ts";
export type {
  CaptionControlsVisibility,
  FieldDropdownOption,
  FieldDropdownValue,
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
} from "./core/types.ts";

/** Svelte 5 の `flushSync()` を既定連携して画面切替を View Transitions API で実行する */
export function runViewTransition(
  update: () => void,
  options?: RunViewTransitionOptions,
): void {
  runCoreViewTransition(update, {
    ...options,
    onFlush: options?.onFlush ?? flushSync,
  });
}
