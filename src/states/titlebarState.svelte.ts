/**
 * カスタムタイトルバーのリアクティブ状態管理（Svelte 5 Runes）
 */
import {
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "../core/runtimeEnv.ts";
import { ThemeController } from "../core/themeControl.ts";
import { findMenuTrigger, isInsideMenuRoot } from "../core/titlebarMenu.ts";
import type {
  ResolvedColorMode,
  ThemeMode,
  TitlebarWindowAdapter,
} from "../core/types.ts";

/** ドラッグ移動・ダブルクリック最大化の対象外とするインタラクティブ要素セレクタ */
const DRAG_EXCLUDED_SELECTOR =
  'button, a, menu, input, select, textarea, label, [role="button"], [data-ank-no-drag]';

/** TitlebarState の初期化オプション */
export interface TitlebarStateOptions {
  /** ウィンドウ操作アダプタ取得関数 */
  readonly getWindowAdapter?: () => TitlebarWindowAdapter | null | undefined;
  /** 内蔵テーマ変更通知コールバック */
  readonly onThemeChange?: (
    mode: ThemeMode,
    resolved: ResolvedColorMode,
  ) => void;
}

/** TitlebarState.mount() のオプション */
export interface TitlebarMountOptions {
  /** 内蔵テーマコントローラの復元・システム追従を有効にするか */
  readonly enableInternalTheme?: boolean;
  /** 内蔵テーマ切替で "system" を含めるかどうか */
  readonly allowSystemTheme?: boolean;
  /** 内蔵テーマの永続化キー */
  readonly themeStorageKey?: string;
}

function isDragExcludedTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element && Boolean(target.closest(DRAG_EXCLUDED_SELECTOR))
  );
}

/**
 * 汎用アプリタイトルバーの実行環境・ウィンドウ状態・メニュー開閉・内蔵テーマを管理する Runes 状態クラス
 */
export class TitlebarState {
  /** Tauri デスクトップランタイム上で動作しているかどうか */
  isTauri = $state<boolean>(false);

  /** PWA Window Controls Overlay が現在有効表示中かどうか */
  isWcoActive = $state<boolean>(false);

  /** ウィンドウが現在最大化されているかどうか */
  isMaximized = $state<boolean>(false);

  /** 現在展開中のドロップダウンメニュー ID（未展開時は null） */
  openMenuId = $state<string | null>(null);

  /** 内蔵テーマコントローラの現在モード */
  internalThemeMode = $state<ThemeMode>("system");

  /** 内蔵テーマコントローラの実効カラーモード */
  internalResolvedColorMode = $state<ResolvedColorMode>("light");

  private readonly getWindowAdapter: () =>
    TitlebarWindowAdapter | null | undefined;
  private themeController: ThemeController | null = null;
  private readonly onThemeChange?: (
    mode: ThemeMode,
    resolved: ResolvedColorMode,
  ) => void;
  private mounted = false;
  private menuRoot: HTMLElement | null = null;
  private adapterBindGeneration = 0;
  private unlistenResize: (() => void) | null = null;
  private boundAdapter: TitlebarWindowAdapter | null = null;

  constructor(options: TitlebarStateOptions = {}) {
    this.getWindowAdapter = options.getWindowAdapter ?? (() => null);
    this.onThemeChange = options.onThemeChange;
  }

  /**
   * このタイトルバーインスタンスが管理するメニューバー要素を登録する
   * @param element メニューバーコンテナ要素（解除時は null）
   */
  setMenuRoot(element: HTMLElement | null): void {
    this.menuRoot = element;
  }

  /**
   * 環境判定・WCO 監視・ウィンドウ最大化追従・外クリック／Escape／フォーカス外れ監視を開始する
   * @param options マウント時の内蔵テーマ設定
   * @returns アンマウント時に呼ぶクリーンアップ関数
   */
  mount(options: TitlebarMountOptions = {}): () => void {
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

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && this.openMenuId !== null) {
        const closedId = this.openMenuId;
        event.preventDefault();
        event.stopPropagation();
        this.openMenuId = null;
        findMenuTrigger(closedId, this.menuRoot)?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent): void => {
      this.closeMenuIfOutside(event.target);
    };

    const handleFocusIn = (event: FocusEvent): void => {
      this.closeMenuIfOutside(event.target);
    };

    const handleWindowBlur = (): void => {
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

  /**
   * 現在の `windowAdapter` に合わせて最大化状態同期とリサイズ監視を再購読する
   */
  syncWindowAdapter(): void {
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

    const syncMaximized = async (): Promise<void> => {
      try {
        const maximized = await adapter.isMaximized();
        if (this.mounted && generation === this.adapterBindGeneration) {
          this.isMaximized = maximized;
        }
      } catch {
        // 取得失敗時は現行状態を維持
      }
    };

    const initWindowListeners = async (): Promise<void> => {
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

  private closeMenuIfOutside(target: EventTarget | null): void {
    if (this.openMenuId === null || isInsideMenuRoot(target, this.menuRoot)) {
      return;
    }
    this.openMenuId = null;
  }

  /**
   * 指定 ID のメニューを開く
   */
  openMenu(menuId: string): void {
    this.openMenuId = menuId;
  }

  /**
   * 指定 ID のメニュー開閉をトグルする
   */
  toggleMenu(menuId: string): void {
    this.openMenuId = this.openMenuId === menuId ? null : menuId;
  }

  /**
   * 既にいずれかのメニューが開いている場合、ホバー先メニューへ切り替える
   */
  hoverMenu(menuId: string): void {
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

  /**
   * 開いているドロップダウンメニューを閉じる
   */
  closeMenu(): void {
    this.openMenuId = null;
  }

  /**
   * タイトルバー左クリック単発ドラッグによるウィンドウ移動を開始する
   */
  startDrag(event: MouseEvent): void {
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
  minimize(): void {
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
  toggleMaximize(event?: MouseEvent): void {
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
  close(): void {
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
  cycleInternalTheme(): void {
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
