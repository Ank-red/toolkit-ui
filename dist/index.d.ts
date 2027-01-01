/**
 * `@ankred/toolkit-ui` コア公開エントリ
 *
 * @deprecated 本パッケージは非推奨です。後継の `aquarim` (https://github.com/Ank-red/aquarim)
 *   へ移行してください。
 * @packageDocumentation
 */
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
} from "./core/changelogGroup.js";
export {
  DIALOG_MOBILE_BREAKPOINT_PX,
  isPointerOutsideDialogRect,
  resolveDialogClosedBy,
  supportsNativeDialogClosedBy,
  type DialogClosedBy,
  type DialogRectLike,
} from "./core/dialog.js";
export { isEditableTarget } from "./core/domInput.js";
export {
  detectRuntimePlatform,
  isStandaloneDisplayMode,
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
  type RuntimeLikeWindow,
  type WcoLikeNavigator,
} from "./core/runtimeEnv.js";
export {
  resolveActiveSettingsCategory,
  sanitizeExternalUrl,
  SETTINGS_DIALOG_BREAKPOINT_PX,
} from "./core/settingsDialog.js";
export {
  readStorageBoolean,
  readStorageJson,
  readStorageString,
  removeStorageItem,
  writeStorageBoolean,
  writeStorageJson,
  writeStorageString,
} from "./core/storage.js";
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
} from "./core/themeControl.js";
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
} from "./core/titlebarLayout.js";
export {
  findMatchingMenuShortcutItem,
  matchesMenuShortcut,
  type ShortcutKeyEventLike,
} from "./core/titlebarMenu.js";
export type {
  CaptionControlsVisibility,
  DialogSize,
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
export {
  ALLOWED_RELEASE_DOWNLOAD_HOSTS,
  classifyVersionUpgrade,
  compareReleaseSemver,
  createUpdateController,
  formatByteSize,
  isValidUpdateChannel,
  parseSemverTag,
  selectUpdateEndpointsFromReleases,
  UPDATE_CHANNEL_OPTIONS,
  validateReleaseDownloadUrl,
  type AvailableUpdateCandidate,
  type CreateUpdateControllerOptions,
  type ParsedSemver,
  type SelectedUpdateEndpoints,
  type UpdateBackendCheckResult,
  type UpdateChannel,
  type UpdateChannelOption,
  type UpdateCheckOutcome,
  type UpdateCheckSummary,
  type UpdateController,
  type UpdateProgressPayload,
  type UpdateScope,
  type UpdateStorageAdapter,
} from "./core/updater.js";
export {
  runViewTransition,
  type RunViewTransitionOptions,
} from "./core/viewTransition.js";
