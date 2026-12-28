export { mountTitlebar } from "./mountTitlebar.ts";
export {
  buildAboutChangelogReleases,
  CHANGELOG_CATEGORY_META,
  classifyChangelogCommit,
  DEFAULT_CHANGELOG_CATEGORY_ORDER,
  groupChangelogCommits,
  parseChangelogEntry,
  stripChangelogPrefix,
  type ChangelogCategory,
  type ChangelogCategoryMeta,
  type ChangelogCommitInput,
  type ChangelogGroup,
  type GroupChangelogOptions,
  type ParsedChangelogEntry,
  type RawChangelogRelease,
} from "./core/changelogGroup.ts";
export { isEditableTarget } from "./core/domInput.ts";
export {
  detectRuntimePlatform,
  isStandaloneDisplayMode,
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "./core/runtimeEnv.ts";
export {
  readStorageBoolean,
  readStorageJson,
  readStorageString,
  removeStorageItem,
  writeStorageBoolean,
  writeStorageJson,
  writeStorageString,
} from "./core/storage.ts";
export {
  resolveActiveSettingsCategory,
  sanitizeExternalUrl,
  SETTINGS_DIALOG_BREAKPOINT_PX,
} from "./core/settingsDialog.ts";
export {
  applyBeerCssColorMode,
  applyBeerCssThemeColor,
  DEFAULT_THEME_STORAGE_KEY,
  getNextThemeMode,
  getThemeModeIcon,
  getThemeModeLabel,
  isValidThemeMode,
  normalizeThemeMode,
  resolveColorMode,
  ThemeController,
  type ThemeControllerOptions,
} from "./core/themeControl.ts";
export {
  applyTitlebarRootCssVars,
  computeTitlebarCssHeight,
  DEFAULT_TITLEBAR_HEIGHT,
  formatVersionLabel,
  isFlowTitlebarPosition,
  isValidCssVarName,
  resetTitlebarRootCssVars,
  resolveToneChipClass,
  SAFE_TOP_CSS_VAR,
  shouldRenderTitlebar,
  shouldShowCaptionButtons,
  TITLEBAR_HEIGHT_CSS_VAR,
} from "./core/titlebarLayout.ts";
export {
  findMatchingMenuShortcutItem,
  matchesMenuShortcut,
  type ShortcutKeyEventLike,
} from "./core/titlebarMenu.ts";
export {
  runViewTransition,
  type RunViewTransitionOptions,
} from "./core/viewTransition.ts";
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
} from "./core/types.ts";
