export { mountTitlebar } from "./components/mountTitlebar.js";
export {
  detectRuntimePlatform,
  isStandaloneDisplayMode,
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "./core/runtimeEnv.js";
export {
  applyBeerCssColorMode,
  applyBeerCssThemeColor,
  DEFAULT_THEME_STORAGE_KEY,
  getNextThemeMode,
  getThemeModeIcon,
  getThemeModeLabel,
  isValidThemeMode,
  resolveColorMode,
  ThemeController,
} from "./core/themeControl.js";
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
