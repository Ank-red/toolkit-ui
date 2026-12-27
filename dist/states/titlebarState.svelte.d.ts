import type {
  ResolvedColorMode,
  ThemeMode,
  TitlebarWindowAdapter,
} from "../core/types.js";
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
export declare class TitlebarState {
  /** Tauri デスクトップランタイム上で動作しているかどうか */
  isTauri: boolean;
  /** PWA Window Controls Overlay が現在有効表示中かどうか */
  isWcoActive: boolean;
  /** ウィンドウが現在最大化されているかどうか */
  isMaximized: boolean;
  /** 現在展開中のドロップダウンメニュー ID（未展開時は null） */
  openMenuId: string | null;
  /** 内蔵テーマコントローラの現在モード */
  internalThemeMode: ThemeMode;
  /** 内蔵テーマコントローラの実効カラーモード */
  internalResolvedColorMode: ResolvedColorMode;
  private readonly getWindowAdapter;
  private themeController;
  private readonly onThemeChange?;
  private mounted;
  private menuRoot;
  private adapterBindGeneration;
  private unlistenResize;
  private boundAdapter;
  constructor(options?: TitlebarStateOptions);
  /**
   * このタイトルバーインスタンスが管理するメニューバー要素を登録する
   * @param element メニューバーコンテナ要素（解除時は null）
   */
  setMenuRoot(element: HTMLElement | null): void;
  /**
   * 環境判定・WCO 監視・ウィンドウ最大化追従・外クリック／Escape／フォーカス外れ監視を開始する
   * @param options マウント時の内蔵テーマ設定
   * @returns アンマウント時に呼ぶクリーンアップ関数
   */
  mount(options?: TitlebarMountOptions): () => void;
  /**
   * 現在の `windowAdapter` に合わせて最大化状態同期とリサイズ監視を再購読する
   */
  syncWindowAdapter(): void;
  private closeMenuIfOutside;
  /**
   * 指定 ID のメニューを開く
   */
  openMenu(menuId: string): void;
  /**
   * 指定 ID のメニュー開閉をトグルする
   */
  toggleMenu(menuId: string): void;
  /**
   * 既にいずれかのメニューが開いている場合、ホバー先メニューへ切り替える
   */
  hoverMenu(menuId: string): void;
  /**
   * 開いているドロップダウンメニューを閉じる
   */
  closeMenu(): void;
  /**
   * タイトルバー左クリック単発ドラッグによるウィンドウ移動を開始する
   */
  startDrag(event: MouseEvent): void;
  /**
   * ウィンドウを最小化する
   */
  minimize(): void;
  /**
   * ウィンドウの最大化と元に戻すを切り替える
   */
  toggleMaximize(event?: MouseEvent): void;
  /**
   * ウィンドウを閉じる
   */
  close(): void;
  /**
   * 内蔵テーマコントローラを次のモードへ切り替える
   */
  cycleInternalTheme(): void;
}
