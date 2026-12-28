export const TITLEBAR_HEIGHT_CSS_VAR = "--ank-titlebar-height";
export const SAFE_TOP_CSS_VAR = "--ank-safe-top";
export const DEFAULT_TITLEBAR_HEIGHT = "2.25rem";
export function shouldRenderTitlebar(params) {
  switch (params.visibility) {
    case "always":
      return true;
    case "tauri-only":
      return params.isTauri;
    case "wco-only":
      return params.isWcoActive;
    case "auto":
      return params.isTauri || params.isWcoActive;
  }
}
export function shouldShowCaptionButtons(params) {
  switch (params.showWindowControls) {
    case "never":
      return false;
    case "always":
      return true;
    case "auto":
      if (params.isWcoActive) {
        return false;
      }
      return params.isTauri || params.hasAdapter;
  }
}
export function computeTitlebarCssHeight(params) {
  if (!params.visible) {
    return "0px";
  }
  const baseHeight = params.height?.trim() || DEFAULT_TITLEBAR_HEIGHT;
  if (params.isWcoActive) {
    return params.position === "fixed"
      ? `env(titlebar-area-height, ${baseHeight})`
      : `max(${baseHeight}, env(titlebar-area-height, ${baseHeight}))`;
  }
  return baseHeight;
}
export function formatVersionLabel(version) {
  const trimmed = version?.trim() ?? "";
  if (!trimmed) {
    return "";
  }
  if (/^[vV]\d/.test(trimmed)) {
    return `v${trimmed.slice(1)}`;
  }
  if (/^\d/.test(trimmed)) {
    return `v${trimmed}`;
  }
  return trimmed;
}
export function resolveToneChipClass(tone = "neutral") {
  switch (tone) {
    case "primary":
      return "fill primary";
    case "secondary":
      return "fill secondary";
    case "tertiary":
      return "fill tertiary";
    case "error":
      return "fill error";
    case "warning":
      return "tertiary-container";
    case "neutral":
      return "border";
  }
}
export function isValidCssVarName(name) {
  return Boolean(name && /^--[a-zA-Z0-9-_]+$/.test(name));
}
export function isFlowTitlebarPosition(position) {
  return position === "static" || position === "flow";
}
export function applyTitlebarRootCssVars(params) {
  const root =
    params.rootElement ??
    (typeof document !== "undefined" ? document.documentElement : null);
  if (!root) {
    return;
  }
  const includeSafeTop = params.syncSafeTop ?? true;
  if (params.syncRootCssVars) {
    root.style.setProperty(TITLEBAR_HEIGHT_CSS_VAR, params.cssHeight);
    root.style.setProperty(
      SAFE_TOP_CSS_VAR,
      includeSafeTop
        ? `max(env(safe-area-inset-top, 0px), var(${TITLEBAR_HEIGHT_CSS_VAR}, 0px))`
        : "env(safe-area-inset-top, 0px)",
    );
  }
  if (params.syncBeerCssTop) {
    root.style.setProperty("--top", `var(${SAFE_TOP_CSS_VAR})`);
  }
  if (isValidCssVarName(params.legacyHeightCssVar)) {
    root.style.setProperty(params.legacyHeightCssVar, params.cssHeight);
  }
}
export function resetTitlebarRootCssVars(params) {
  const root =
    params.rootElement ??
    (typeof document !== "undefined" ? document.documentElement : null);
  if (!root) {
    return;
  }
  if (params.syncRootCssVars) {
    root.style.setProperty(TITLEBAR_HEIGHT_CSS_VAR, "0px");
    root.style.setProperty(SAFE_TOP_CSS_VAR, "env(safe-area-inset-top, 0px)");
  }
  if (params.syncBeerCssTop) {
    root.style.removeProperty("--top");
  }
  if (isValidCssVarName(params.legacyHeightCssVar)) {
    root.style.setProperty(params.legacyHeightCssVar, "0px");
  }
}
