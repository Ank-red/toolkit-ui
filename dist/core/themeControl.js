export const DEFAULT_THEME_STORAGE_KEY = "ankred_toolkit_ui_theme_mode";
export function isValidThemeMode(value) {
  return value === "light" || value === "dark" || value === "system";
}
export function normalizeThemeMode(raw, fallback = "system") {
  if (raw === "auto" || raw === "system") {
    return "system";
  }
  if (raw === "light" || raw === "dark") {
    return raw;
  }
  return fallback;
}
export function resolveColorMode(mode, systemPrefersDark) {
  if (mode === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return mode;
}
export function getNextThemeMode(current, allowSystem = true) {
  if (!allowSystem) {
    return current === "dark" ? "light" : "dark";
  }
  switch (current) {
    case "light":
      return "dark";
    case "dark":
      return "system";
    case "system":
      return "light";
  }
}
export function getThemeModeIcon(mode) {
  switch (mode) {
    case "light":
      return "light_mode";
    case "dark":
      return "dark_mode";
    case "system":
      return "brightness_auto";
  }
}
export function getThemeModeLabel(mode) {
  switch (mode) {
    case "light":
      return "ライト";
    case "dark":
      return "ダーク";
    case "system":
      return "システム連動";
  }
}
export function applyBeerCssColorMode(resolved) {
  if (typeof ui === "function") {
    ui("mode", resolved);
  }
  if (typeof document !== "undefined" && document.body) {
    document.body.classList.toggle("dark", resolved === "dark");
    document.body.classList.toggle("light", resolved === "light");
  }
}
export function applyBeerCssThemeColor(hexColor) {
  const trimmed = hexColor.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return;
  }
  if (typeof ui === "function") {
    ui("theme", trimmed);
  }
}

export class ThemeController {
  storageKey;
  defaultMode;
  allowSystem;
  currentMode;
  constructor(options = {}) {
    this.storageKey = options.storageKey ?? DEFAULT_THEME_STORAGE_KEY;
    this.allowSystem = options.allowSystem ?? true;
    const requestedDefault =
      options.defaultMode ?? (this.allowSystem ? "system" : "dark");
    this.defaultMode =
      !this.allowSystem && requestedDefault === "system"
        ? "dark"
        : requestedDefault;
    this.currentMode = this.defaultMode;
  }
  get mode() {
    return this.currentMode;
  }
  get resolved() {
    return resolveColorMode(this.currentMode, this.getSystemPrefersDark());
  }
  restore() {
    try {
      const saved =
        typeof localStorage !== "undefined"
          ? localStorage.getItem(this.storageKey)
          : null;
      if (isValidThemeMode(saved)) {
        this.currentMode =
          !this.allowSystem && saved === "system" ? this.defaultMode : saved;
      }
    } catch {}
    applyBeerCssColorMode(this.resolved);
    return this.currentMode;
  }
  setMode(mode) {
    const normalized =
      !this.allowSystem && mode === "system" ? this.defaultMode : mode;
    this.currentMode = normalized;
    const nextResolved = this.resolved;
    applyBeerCssColorMode(nextResolved);
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(this.storageKey, normalized);
      }
    } catch {}
    return nextResolved;
  }
  cycle() {
    const nextMode = getNextThemeMode(this.currentMode, this.allowSystem);
    const resolved = this.setMode(nextMode);
    return { mode: nextMode, resolved };
  }
  observeSystemTheme(onChange) {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return () => {};
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => {
      if (this.currentMode !== "system") {
        return;
      }
      const nextResolved = this.resolved;
      applyBeerCssColorMode(nextResolved);
      onChange?.(this.currentMode, nextResolved);
    };
    media.addEventListener("change", listener);
    return () => {
      media.removeEventListener("change", listener);
    };
  }
  getSystemPrefersDark() {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return false;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
}
