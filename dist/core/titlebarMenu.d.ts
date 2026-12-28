/** タイトルバーのドロップダウンメニュー開閉・キーボード移動・項目解決ロジック */
import type {
  TitlebarMenu,
  TitlebarMenuEntry,
  TitlebarMenuSeparator,
} from "./types.js";
/** 指定メニューに関連付くトリガーボタンと有効な項目ボタン群 */
export interface MenuDomElements {
  /** メニュー開閉トリガーボタン（見つからない場合は null） */
  readonly trigger: HTMLButtonElement | null;
  /** ドロップダウン内の有効なメニュー項目ボタン配列 */
  readonly items: HTMLButtonElement[];
}
/**
 * メニュー要素が区切り線かどうかを判定する型ガード
 *
 * @param entry 判定対象のメニュー要素
 */
export declare function isMenuSeparator(
  entry: TitlebarMenuEntry,
): entry is TitlebarMenuSeparator;
/**
 * イベントターゲットがタイトルバーメニュー領域内かどうかを判定する
 *
 * @param target PointerEvent / FocusEvent の target
 * @param menuRoot 判定対象インスタンスのメニューバー要素（省略時は属性セレクタで判定）
 */
export declare function isInsideMenuRoot(
  target: EventTarget | null,
  menuRoot?: Element | null,
): boolean;
/**
 * 指定 ID のメニュートリガーボタンを DOM から検索する
 *
 * @param menuId 対象メニュー ID
 * @param root 検索起点ノード（省略時は document）
 */
export declare function findMenuTrigger(
  menuId: string,
  root?: ParentNode | null,
): HTMLButtonElement | null;
/**
 * 指定 ID のメニュートリガーボタンと有効なドロップダウン項目一覧を取得する
 *
 * @param menuId 対象メニュー ID
 * @param root 検索起点ノード（省略時は document）
 */
export declare function findMenuElements(
  menuId: string,
  root?: ParentNode | null,
): MenuDomElements;
/**
 * メニューバーの単一 Tab ストップ（tabindex=0）を付与すべき有効メニュー ID を返す
 *
 * @param menus メニュー定義配列
 * @param openMenuId 現在展開中のメニュー ID
 * @param preferredMenuId 直近でフォーカス・操作されたメニュー ID
 */
export declare function resolveTabbableMenuId(
  menus: readonly TitlebarMenu[],
  openMenuId: string | null,
  preferredMenuId: string | null,
): string | null;
/**
 * 有効なメニューの中から前後へ循環移動した次のメニュー ID を返す
 *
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
 *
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
 *
 * @param key KeyboardEvent.key
 */
export declare function resolveMenuTriggerKeyAction(
  key: string,
): MenuTriggerKeyAction | null;
/**
 * ドロップダウン内の keydown イベントから実行すべき操作を解決する
 *
 * @param key KeyboardEvent.key
 * @param activeIndex 現在フォーカス中の項目インデックス（未一致時は -1）
 * @param itemCount 有効な項目数
 */
export declare function resolveDropdownKeyAction(
  key: string,
  activeIndex: number,
  itemCount: number,
): DropdownKeyAction | null;
