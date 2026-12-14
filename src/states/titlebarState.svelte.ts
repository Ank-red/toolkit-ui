import {
  isTauriRuntime,
  isWindowControlsOverlayActive,
  observeWindowControlsOverlay,
} from "../core/runtimeEnv.ts";
import { ThemeController } from "../core/themeControl.ts";
import type {
  ResolvedColorMode,
  ThemeMode,
  TitlebarWindowAdapter,
} from "../core/types.ts";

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
  private themeController: ThemeController;
  private readonly onThemeChange?: (
    mode: ThemeMode,
    resolved: ResolvedColorMode,
  ) => void;

  constructor(options: TitlebarStateOptions = {}) {
    this.getWindowAdapter = options.getWindowAdapter ?? (() => null);
    this.onThemeChange = options.onThemeChange;
    this.themeController = new ThemeController({
      allowSystem: true,
    });
    this.internalThemeMode = this.themeController.mode;
    this.internalResolvedColorMode = this.themeController.resolved;
  }

  /**
   * 環境判定・WCO 監視・ウィンドウ最大化追従・外クリック／Escape 監視を開始する
   * @param options マウント時の内蔵テーマ設定
   * @returns アンマウント時に呼ぶクリーンアップ関数
   */
  mount(options: TitlebarMountOptions = {}): () => void {
    this.isTauri = isTauriRuntime();
    this.isWcoActive = isWindowControlsOverlayActive();
    this.themeController = new ThemeController({
      storageKey: options.themeStorageKey,
      allowSystem: options.allowSystemTheme ?? true,
    });
    this.internalThemeMode = this.themeController.mode;
    this.internalResolvedColorMode = this.themeController.resolved;

    let disposed = false;
    let unlistenResize: (() => void) | null = null;

    const cleanupWco = observeWindowControlsOverlay((visible) => {
      if (!disposed) {
        this.isWcoActive = visible;
      }
    });

    const cleanupSystemTheme = options.enableInternalTheme
      ? (() => {
          this.internalThemeMode = this.themeController.restore();
          this.internalResolvedColorMode = this.themeController.resolved;
          return this.themeController.observeSystemTheme((mode, resolved) => {
            if (!disposed) {
              this.internalThemeMode = mode;
              this.internalResolvedColorMode = resolved;
              this.onThemeChange?.(mode, resolved);
            }
          });
        })()
      : () => {};

    const adapter = this.getWindowAdapter();
    if (adapter?.isSupported()) {
      const syncMaximized = async (): Promise<void> => {
        try {
          const maximized = await adapter.isMaximized();
          if (!disposed) {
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
          if (disposed) {
            unlisten();
          } else {
            unlistenResize = unlisten;
          }
        } catch {
          // 非対応環境ではスキップ
        }
      };

      void initWindowListeners();
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && this.openMenuId !== null) {
        event.preventDefault();
        event.stopPropagation();
        this.openMenuId = null;
      }
    };

    const handlePointerDown = (event: PointerEvent): void => {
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
    }

    return () => {
      disposed = true;
      cleanupWco();
      cleanupSystemTheme();
      unlistenResize?.();
      if (typeof window !== "undefined") {
        window.removeEventListener("keydown", handleKeyDown, true);
        window.removeEventListener("pointerdown", handlePointerDown);
      }
    };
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
    const target = event.target;
    if (target instanceof Element && target.closest("[data-ank-no-drag]")) {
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
  toggleMaximize(): void {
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
    const next = this.themeController.cycle();
    this.internalThemeMode = next.mode;
    this.internalResolvedColorMode = next.resolved;
    this.onThemeChange?.(next.mode, next.resolved);
  }
}
