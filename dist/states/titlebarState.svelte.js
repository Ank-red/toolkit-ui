import {
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "../core/runtimeEnv.js";
import { ThemeController } from "../core/themeControl.js";
import { findMenuTrigger, isInsideMenuRoot } from "../core/titlebarMenu.js";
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
  menuRoot = null;
  adapterBindGeneration = 0;
  unlistenResize = null;
  boundAdapter = null;
  constructor(options = {}) {
    this.getWindowAdapter = options.getWindowAdapter ?? (() => null);
    this.onThemeChange = options.onThemeChange;
  }
  setMenuRoot(element) {
    this.menuRoot = element;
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
        findMenuTrigger(closedId, this.menuRoot)?.focus();
      }
    };
    const handlePointerDown = (event) => {
      this.closeMenuIfOutside(event.target);
    };
    const handleFocusIn = (event) => {
      this.closeMenuIfOutside(event.target);
    };
    const handleWindowBlur = () => {
      this.closeMenu();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", handleKeyDown, true);
      window.addEventListener("pointerdown", handlePointerDown);
      window.addEventListener("focusin", handleFocusIn);
      window.addEventListener("blur", handleWindowBlur);
    }
    return () => {
      disposed = true;
      this.mounted = false;
      this.menuRoot = null;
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
        window.removeEventListener("blur", handleWindowBlur);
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
  closeMenuIfOutside(target) {
    if (this.openMenuId === null || isInsideMenuRoot(target, this.menuRoot)) {
      return;
    }
    this.openMenuId = null;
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
      if (
        typeof document !== "undefined" &&
        isInsideMenuRoot(document.activeElement, this.menuRoot)
      ) {
        findMenuTrigger(menuId, this.menuRoot)?.focus({ preventScroll: true });
      }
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
