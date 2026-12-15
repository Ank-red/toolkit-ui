export { mountTitlebar } from "./components/mountTitlebar.js";
export {
  detectRuntimePlatform,
  isStandaloneDisplayMode,
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "./core/runtimeEnv.js";
export {
  applyTitlebarRootCssVars,
  computeTitlebarCssHeight,
  DEFAULT_TITLEBAR_HEIGHT,
  formatVersionLabel,
  isValidCssVarName,
  resetTitlebarRootCssVars,
  resolveToneChipClass,
  SAFE_TOP_CSS_VAR,
  shouldRenderTitlebar,
  shouldShowCaptionButtons,
  TITLEBAR_HEIGHT_CSS_VAR,
} from "./core/titlebarLayout.js";
export type {
  CaptionControlsVisibility,
  MountedTitlebar,
  MountTitlebarOptions,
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
