import {
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "../core/runtimeEnv.js";
import { ThemeController } from "../core/themeControl.js";
const DRAG_EXCLUDED_SELECTOR =
  'button, a, menu, input, select, textarea, label, [role="button"], [data-ank-no-drag]';
function isDragExcludedTarget(target) {
  return (
    target instanceof Element && Boolean(target.closest(DRAG_EXCLUDED_SELECTOR))
  );
}

export class TitlebarState {
  isTauri = $state(false);
  isWcoActive = $state(false);
  isMaximized = $state(false);
  openMenuId = $state(null);
  internalThemeMode = $state("system");
  internalResolvedColorMode = $state("light");
  getWindowAdapter;
  themeController = null;
  onThemeChange;
  mounted = false;
  adapterBindGeneration = 0;
  unlistenResize = null;
  boundAdapter = null;
  constructor(options = {}) {
    this.getWindowAdapter = options.getWindowAdapter ?? (() => null);
    this.onThemeChange = options.onThemeChange;
  }
  mount(options = {}) {
    this.mounted = true;
    this.isTauri = isTauriRuntime();
    this.isWcoActive = isWindowControlsOverlayActive();
    let disposed = false;
    const cleanupWco = observeWindowControlsOverlay((visible) => {
      if (!disposed) {
        this.isWcoActive = visible;
      }
    });
    const cleanupSystemTheme = options.enableInternalTheme
      ? (() => {
          this.themeController = new ThemeController({
            storageKey: options.themeStorageKey,
            allowSystem: options.allowSystemTheme ?? true,
          });
          this.internalThemeMode = this.themeController.restore();
          this.internalResolvedColorMode = this.themeController.resolved;
          this.onThemeChange?.(
            this.internalThemeMode,
            this.internalResolvedColorMode,
          );
          return this.themeController.observeSystemTheme((mode, resolved) => {
            if (!disposed) {
              this.internalThemeMode = mode;
              this.internalResolvedColorMode = resolved;
              this.onThemeChange?.(mode, resolved);
            }
          });
        })()
      : () => {};
    this.syncWindowAdapter();
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && this.openMenuId !== null) {
        const closedId = this.openMenuId;
        event.preventDefault();
        event.stopPropagation();
        this.openMenuId = null;
        this.focusMenuTrigger(closedId);
      }
    };
    const handlePointerDown = (event) => {
      if (this.openMenuId === null) {
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("[data-ank-titlebar-menu-root]")
      ) {
        return;
      }
      this.openMenuId = null;
    };
    const handleFocusIn = (event) => {
      if (this.openMenuId === null) {
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("[data-ank-titlebar-menu-root]")
      ) {
        return;
      }
      this.openMenuId = null;
    };
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", handleKeyDown, true);
      window.addEventListener("pointerdown", handlePointerDown);
      window.addEventListener("focusin", handleFocusIn);
    }
    return () => {
      disposed = true;
      this.mounted = false;
      this.adapterBindGeneration += 1;
      cleanupWco();
      cleanupSystemTheme();
      this.unlistenResize?.();
      this.unlistenResize = null;
      this.boundAdapter = null;
      if (typeof window !== "undefined") {
        window.removeEventListener("keydown", handleKeyDown, true);
        window.removeEventListener("pointerdown", handlePointerDown);
        window.removeEventListener("focusin", handleFocusIn);
      }
    };
  }
  syncWindowAdapter() {
    if (!this.mounted) {
      return;
    }
    const adapter = this.getWindowAdapter() ?? null;
    if (adapter === this.boundAdapter) {
      return;
    }
    this.adapterBindGeneration += 1;
    const generation = this.adapterBindGeneration;
    this.unlistenResize?.();
    this.unlistenResize = null;
    this.boundAdapter = adapter;
    if (!adapter?.isSupported()) {
      this.isMaximized = false;
      return;
    }
    const syncMaximized = async () => {
      try {
        const maximized = await adapter.isMaximized();
        if (this.mounted && generation === this.adapterBindGeneration) {
          this.isMaximized = maximized;
        }
      } catch {}
    };
    const initWindowListeners = async () => {
      await syncMaximized();
      try {
        const unlisten = await adapter.onResized(() => {
          syncMaximized();
        });
        if (!this.mounted || generation !== this.adapterBindGeneration) {
          unlisten();
        } else {
          this.unlistenResize = unlisten;
        }
      } catch {}
    };
    initWindowListeners();
  }
  focusMenuTrigger(menuId) {
    if (typeof document === "undefined") {
      return;
    }
    const triggers = document.querySelectorAll("[data-ank-menu-trigger]");
    for (const trigger of triggers) {
      if (trigger.dataset.ankMenuTrigger === menuId) {
        trigger.focus();
        return;
      }
    }
  }
  openMenu(menuId) {
    this.openMenuId = menuId;
  }
  toggleMenu(menuId) {
    this.openMenuId = this.openMenuId === menuId ? null : menuId;
  }
  hoverMenu(menuId) {
    if (this.openMenuId !== null && this.openMenuId !== menuId) {
      this.openMenuId = menuId;
    }
  }
  closeMenu() {
    this.openMenuId = null;
  }
  startDrag(event) {
    if (event.button !== 0 || event.detail !== 1) {
      return;
    }
    if (isDragExcludedTarget(event.target)) {
      return;
    }
    this.openMenuId = null;
    const adapter = this.getWindowAdapter();
    if (!adapter?.isSupported()) {
      return;
    }
    adapter.startDragging().catch(() => {});
  }
  minimize() {
    this.openMenuId = null;
    const adapter = this.getWindowAdapter();
    if (!adapter?.isSupported()) {
      return;
    }
    adapter.minimize().catch(() => {});
  }
  toggleMaximize(event) {
    if (event && isDragExcludedTarget(event.target)) {
      return;
    }
    this.openMenuId = null;
    const adapter = this.getWindowAdapter();
    if (!adapter?.isSupported()) {
      return;
    }
    adapter
      .toggleMaximize()
      .then(() => adapter.isMaximized())
      .then((maximized) => {
        this.isMaximized = maximized;
      })
      .catch(() => {});
  }
  close() {
    this.openMenuId = null;
    const adapter = this.getWindowAdapter();
    if (!adapter?.isSupported()) {
      return;
    }
    adapter.close().catch(() => {});
  }
  cycleInternalTheme() {
    this.openMenuId = null;
    if (!this.themeController) {
      this.themeController = new ThemeController({ allowSystem: true });
    }
    const next = this.themeController.cycle();
    this.internalThemeMode = next.mode;
    this.internalResolvedColorMode = next.resolved;
    this.onThemeChange?.(next.mode, next.resolved);
  }
}
