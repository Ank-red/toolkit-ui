export type {
  BarTitleProps,
  SettingsAboutPanelProps,
  SettingsDialogProps,
} from "./core/svelteComponentProps.ts";
export { default as BarTitle } from "./components/BarTitle.svelte";
export { default as SettingsAboutPanel } from "./components/SettingsAboutPanel.svelte";
export { default as SettingsDialog } from "./components/SettingsDialog.svelte";
export {
  runViewTransition,
  type RunViewTransitionOptions,
} from "./core/viewTransition.ts";
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.ts";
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
} from "./core/types.ts";
