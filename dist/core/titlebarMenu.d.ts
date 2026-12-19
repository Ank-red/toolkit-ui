/**
 * タイトルバーのドロップダウンメニュー開閉・キーボード移動・項目解決ロジック
 */
import type {
  TitlebarMenu,
  TitlebarMenuEntry,
  TitlebarMenuSeparator,
} from "./types.js";
/** メニュー開閉トリガー・ドロップダウン全体を囲むコンテナ要素セレクタ */
export declare const MENU_ROOT_SELECTOR = "[data-ank-titlebar-menu-root]";
/** メニュー開閉トリガーボタンを識別するセレクタ */
export declare const MENU_TRIGGER_SELECTOR = "[data-ank-menu-trigger]";
/** ドロップダウンメニュー要素を識別するセレクタ */
export declare const MENU_DROPDOWN_SELECTOR = "[data-ank-menu-dropdown]";
/** 操作可能なメニュー項目ボタンのセレクタ */
export declare const ENABLED_MENU_ITEM_SELECTOR =
  'button[role="menuitem"]:not(:disabled)';
/** 指定メニューに関連付くトリガーボタンと有効な項目ボタン群 */
export interface MenuDomElements {
  /** メニュー開閉トリガーボタン（見つからない場合は null） */
  readonly trigger: HTMLButtonElement | null;
  /** ドロップダウン内の有効なメニュー項目ボタン配列 */
  readonly items: HTMLButtonElement[];
}
/**
 * メニュー要素が区切り線かどうかを判定する型ガード
 * @param entry 判定対象のメニュー要素
 */
export declare function isMenuSeparator(
  entry: TitlebarMenuEntry,
): entry is TitlebarMenuSeparator;
/**
 * イベントターゲットがタイトルバーメニュー領域内かどうかを判定する
 * @param target PointerEvent / FocusEvent の target
 */
export declare function isInsideMenuRoot(target: EventTarget | null): boolean;
/**
 * 指定 ID のメニュートリガーボタンを DOM から検索する
 * @param menuId 対象メニュー ID
 */
export declare function findMenuTrigger(
  menuId: string,
): HTMLButtonElement | null;
/**
 * 指定 ID のメニュートリガーボタンと有効なドロップダウン項目一覧を取得する
 * @param menuId 対象メニュー ID
 */
export declare function findMenuElements(menuId: string): MenuDomElements;
/**
 * 有効なメニューの中から前後へ循環移動した次のメニュー ID を返す
 * @param menus メニュー定義配列
 * @param currentMenuId 現在のメニュー ID
 * @param delta 移動方向（-1: 左 / 1: 右）
 */
export declare function resolveAdjacentMenuId(
  menus: readonly TitlebarMenu[],
  currentMenuId: string,
  delta: -1 | 1,
): string | null;
/**
 * ドロップダウン内キーボード操作に対応する次のフォーカス位置を計算する
 * @param key KeyboardEvent.key
 * @param activeIndex 現在フォーカス中の項目インデックス（未一致時は -1）
 * @param itemCount 有効な項目数
 */
export declare function resolveDropdownFocusIndex(
  key: string,
  activeIndex: number,
  itemCount: number,
): number | null;
/** メニュートリガー上のキーボード操作種別 */
export type MenuTriggerKeyAction =
  | {
      readonly type: "open-item";
      readonly position: "first" | "last";
    }
  | {
      readonly type: "move";
      readonly delta: -1 | 1;
    };
/** ドロップダウン上のキーボード操作種別 */
export type DropdownKeyAction =
  | {
      readonly type: "focus-index";
      readonly index: number;
    }
  | {
      readonly type: "move";
      readonly delta: -1 | 1;
    };
/**
 * メニュートリガーの keydown イベントから実行すべき操作を解決する
 * @param key KeyboardEvent.key
 */
export declare function resolveMenuTriggerKeyAction(
  key: string,
): MenuTriggerKeyAction | null;
/**
 * ドロップダウン内の keydown イベントから実行すべき操作を解決する
 * @param key KeyboardEvent.key
 * @param activeIndex 現在フォーカス中の項目インデックス（未一致時は -1）
 * @param itemCount 有効な項目数
 */
export declare function resolveDropdownKeyAction(
  key: string,
  activeIndex: number,
  itemCount: number,
): DropdownKeyAction | null;
