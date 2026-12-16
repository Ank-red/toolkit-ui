export function isTauriRuntime(
  win = typeof window !== "undefined" ? window : undefined,
) {
  return Boolean(
    win && "__TAURI_INTERNALS__" in win && win.__TAURI_INTERNALS__,
  );
}
export function isWindowControlsOverlayActive(
  nav = typeof navigator !== "undefined" ? navigator : undefined,
) {
  return Boolean(nav?.windowControlsOverlay?.visible);
}
export function isStandaloneDisplayMode(
  win = typeof window !== "undefined" ? window : undefined,
) {
  if (!win || typeof win.matchMedia !== "function") {
    return false;
  }
  return (
    win.matchMedia("(display-mode: window-controls-overlay)").matches ||
    win.matchMedia("(display-mode: standalone)").matches
  );
}
export function detectRuntimePlatform(
  win = typeof window !== "undefined" ? window : undefined,
) {
  if (isTauriRuntime(win)) {
    return "tauri";
  }
  if (isWindowControlsOverlayActive(win?.navigator)) {
    return "pwa-wco";
  }
  if (isStandaloneDisplayMode(win)) {
    return "pwa-standalone";
  }
  return "browser";
}
export function observeWindowControlsOverlay(
  onChange,
  nav = typeof navigator !== "undefined" ? navigator : undefined,
) {
  const overlay = nav?.windowControlsOverlay;
  if (!overlay || typeof overlay.addEventListener !== "function") {
    return () => {};
  }
  const handleGeometryChange = () => {
    onChange(Boolean(overlay.visible));
  };
  overlay.addEventListener("geometrychange", handleGeometryChange);
  return () => {
    if (typeof overlay.removeEventListener === "function") {
      overlay.removeEventListener("geometrychange", handleGeometryChange);
    }
  };
}
