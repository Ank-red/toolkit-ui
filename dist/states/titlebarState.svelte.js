import {
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "../core/runtimeEnv.js";
import { ThemeController } from "../core/themeControl.js";
/** ドラッグ移動・ダブルクリック最大化の対象外とするインタラクティブ要素セレクタ */
const DRAG_EXCLUDED_SELECTOR =
  'button, a, menu, input, select, textarea, label, [role="button"], [data-ank-no-drag]';
function isDragExcludedTarget(target) {
  return (
    target instanceof Element && Boolean(target.closest(DRAG_EXCLUDED_SELECTOR))
  );
}
/**
 * 汎用アプリタイトルバーの実行環境・ウィンドウ状態・メニュー開閉・内蔵テーマを管理する Runes 状態クラス
 */
export class TitlebarState {
  /** Tauri デスクトップランタイム上で動作しているかどうか */
  isTauri = $state(false);
  /** PWA Window Controls Overlay が現在有効表示中かどうか */
  isWcoActive = $state(false);
  /** ウィンドウが現在最大化されているかどうか */
  isMaximized = $state(false);
  /** 現在展開中のドロップダウンメニュー ID（未展開時は null） */
  openMenuId = $state(null);
  /** 内蔵テーマコントローラの現在モード */
  internalThemeMode = $state("system");
  /** 内蔵テーマコントローラの実効カラーモード */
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
  /**
   * 環境判定・WCO 監視・ウィンドウ最大化追従・外クリック／Escape／フォーカス外れ監視を開始する
   * @param options マウント時の内蔵テーマ設定
   * @returns アンマウント時に呼ぶクリーンアップ関数
   */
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
  /**
   * 現在の `windowAdapter` に合わせて最大化状態同期とリサイズ監視を再購読する
   */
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
      } catch {
        // 取得失敗時は現行状態を維持
      }
    };
    const initWindowListeners = async () => {
      await syncMaximized();
      try {
        const unlisten = await adapter.onResized(() => {
          void syncMaximized();
        });
        if (!this.mounted || generation !== this.adapterBindGeneration) {
          unlisten();
        } else {
          this.unlistenResize = unlisten;
        }
      } catch {
        // 非対応環境ではスキップ
      }
    };
    void initWindowListeners();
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
  /**
   * 指定 ID のメニューを開く
   */
  openMenu(menuId) {
    this.openMenuId = menuId;
  }
  /**
   * 指定 ID のメニュー開閉をトグルする
   */
  toggleMenu(menuId) {
    this.openMenuId = this.openMenuId === menuId ? null : menuId;
  }
  /**
   * 既にいずれかのメニューが開いている場合、ホバー先メニューへ切り替える
   */
  hoverMenu(menuId) {
    if (this.openMenuId !== null && this.openMenuId !== menuId) {
      this.openMenuId = menuId;
    }
  }
  /**
   * 開いているドロップダウンメニューを閉じる
   */
  closeMenu() {
    this.openMenuId = null;
  }
  /**
   * タイトルバー左クリック単発ドラッグによるウィンドウ移動を開始する
   */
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
    void adapter.startDragging().catch(() => {});
  }
  /**
   * ウィンドウを最小化する
   */
  minimize() {
    this.openMenuId = null;
    const adapter = this.getWindowAdapter();
    if (!adapter?.isSupported()) {
      return;
    }
    void adapter.minimize().catch(() => {});
  }
  /**
   * ウィンドウの最大化と元に戻すを切り替える
   */
  toggleMaximize(event) {
    if (event && isDragExcludedTarget(event.target)) {
      return;
    }
    this.openMenuId = null;
    const adapter = this.getWindowAdapter();
    if (!adapter?.isSupported()) {
      return;
    }
    void adapter
      .toggleMaximize()
      .then(() => adapter.isMaximized())
      .then((maximized) => {
        this.isMaximized = maximized;
      })
      .catch(() => {});
  }
  /**
   * ウィンドウを閉じる
   */
  close() {
    this.openMenuId = null;
    const adapter = this.getWindowAdapter();
    if (!adapter?.isSupported()) {
      return;
    }
    void adapter.close().catch(() => {});
  }
  /**
   * 内蔵テーマコントローラを次のモードへ切り替える
   */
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
