/** タイトルバーのドロップダウンメニュー開閉・キーボード移動・項目解決ロジック */
import type {
  TitlebarMenu,
  TitlebarMenuEntry,
  TitlebarMenuSeparator,
} from "./types.ts";

/** メニュー開閉トリガー・ドロップダウン全体を囲むコンテナ要素セレクタ */
const MENU_ROOT_SELECTOR = "[data-ank-titlebar-menu-root]";

/** メニュー開閉トリガーボタンを識別するセレクタ */
const MENU_TRIGGER_SELECTOR = "[data-ank-menu-trigger]";

/** ドロップダウンメニュー要素を識別するセレクタ */
const MENU_DROPDOWN_SELECTOR = "[data-ank-menu-dropdown]";

/** 操作可能なメニュー項目ボタンのセレクタ */
const ENABLED_MENU_ITEM_SELECTOR = 'button[role="menuitem"]:not(:disabled)';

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
export function isMenuSeparator(
  entry: TitlebarMenuEntry,
): entry is TitlebarMenuSeparator {
  return entry.kind === "separator";
}

/**
 * イベントターゲットがタイトルバーメニュー領域内かどうかを判定する
 *
 * @param target PointerEvent / FocusEvent の target
 * @param menuRoot 判定対象インスタンスのメニューバー要素（省略時は属性セレクタで判定）
 */
export function isInsideMenuRoot(
  target: EventTarget | null,
  menuRoot?: Element | null,
): boolean {
  if (menuRoot) {
    return target instanceof Node && menuRoot.contains(target);
  }
  return (
    target instanceof Element && Boolean(target.closest(MENU_ROOT_SELECTOR))
  );
}

/**
 * 指定 ID のメニュートリガーボタンを DOM から検索する
 *
 * @param menuId 対象メニュー ID
 * @param root 検索起点ノード（省略時は document）
 */
export function findMenuTrigger(
  menuId: string,
  root?: ParentNode | null,
): HTMLButtonElement | null {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) {
    return null;
  }
  for (const el of scope.querySelectorAll<HTMLButtonElement>(
    MENU_TRIGGER_SELECTOR,
  )) {
    if (el.dataset["ankMenuTrigger"] === menuId) {
      return el;
    }
  }
  return null;
}

/**
 * 指定 ID のメニュートリガーボタンと有効なドロップダウン項目一覧を取得する
 *
 * @param menuId 対象メニュー ID
 * @param root 検索起点ノード（省略時は document）
 */
export function findMenuElements(
  menuId: string,
  root?: ParentNode | null,
): MenuDomElements {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) {
    return { trigger: null, items: [] };
  }
  const trigger = findMenuTrigger(menuId, scope);
  let dropdown: HTMLElement | null = null;
  for (const el of scope.querySelectorAll<HTMLElement>(
    MENU_DROPDOWN_SELECTOR,
  )) {
    if (el.dataset["ankMenuDropdown"] === menuId) {
      dropdown = el;
      break;
    }
  }
  const items = dropdown
    ? Array.from(
        dropdown.querySelectorAll<HTMLButtonElement>(
          ENABLED_MENU_ITEM_SELECTOR,
        ),
      )
    : [];
  return { trigger, items };
}

/**
 * メニューバーの単一 Tab ストップ（tabindex=0）を付与すべき有効メニュー ID を返す
 *
 * @param menus メニュー定義配列
 * @param openMenuId 現在展開中のメニュー ID
 * @param preferredMenuId 直近でフォーカス・操作されたメニュー ID
 */
export function resolveTabbableMenuId(
  menus: readonly TitlebarMenu[],
  openMenuId: string | null,
  preferredMenuId: string | null,
): string | null {
  const enabledMenus = menus.filter((menu) => !menu.disabled);
  if (enabledMenus.length === 0) {
    return null;
  }
  if (
    openMenuId !== null &&
    enabledMenus.some((menu) => menu.id === openMenuId)
  ) {
    return openMenuId;
  }
  if (
    preferredMenuId !== null &&
    enabledMenus.some((menu) => menu.id === preferredMenuId)
  ) {
    return preferredMenuId;
  }
  return enabledMenus[0]?.id ?? null;
}

/**
 * 有効なメニューの中から前後へ循環移動した次のメニュー ID を返す
 *
 * @param menus メニュー定義配列
 * @param currentMenuId 現在のメニュー ID
 * @param delta 移動方向（-1: 左 / 1: 右）
 */
export function resolveAdjacentMenuId(
  menus: readonly TitlebarMenu[],
  currentMenuId: string,
  delta: -1 | 1,
): string | null {
  const enabledMenus = menus.filter((menu) => !menu.disabled);
  if (enabledMenus.length === 0) {
    return null;
  }
  const currentIndex = enabledMenus.findIndex(
    (menu) => menu.id === currentMenuId,
  );
  const nextIndex =
    currentIndex < 0
      ? 0
      : (currentIndex + delta + enabledMenus.length) % enabledMenus.length;
  return enabledMenus[nextIndex]?.id ?? null;
}

/**
 * ドロップダウン内キーボード操作に対応する次のフォーカス位置を計算する
 *
 * @param key KeyboardEvent.key
 * @param activeIndex 現在フォーカス中の項目インデックス（未一致時は -1）
 * @param itemCount 有効な項目数
 */
export function resolveDropdownFocusIndex(
  key: string,
  activeIndex: number,
  itemCount: number,
): number | null {
  if (itemCount <= 0) {
    return null;
  }
  switch (key) {
    case "ArrowDown":
      return activeIndex < 0 ? 0 : (activeIndex + 1) % itemCount;
    case "ArrowUp":
      return activeIndex <= 0 ? itemCount - 1 : activeIndex - 1;
    case "Home":
      return 0;
    case "End":
      return itemCount - 1;
    default:
      return null;
  }
}

/** メニュートリガー上のキーボード操作種別 */
export type MenuTriggerKeyAction =
  | { readonly type: "open-item"; readonly position: "first" | "last" }
  | { readonly type: "move"; readonly delta: -1 | 1 };

/** ドロップダウン上のキーボード操作種別 */
export type DropdownKeyAction =
  | { readonly type: "focus-index"; readonly index: number }
  | { readonly type: "move"; readonly delta: -1 | 1 };

/**
 * メニュートリガーの keydown イベントから実行すべき操作を解決する
 *
 * @param key KeyboardEvent.key
 */
export function resolveMenuTriggerKeyAction(
  key: string,
): MenuTriggerKeyAction | null {
  switch (key) {
    case "ArrowDown":
      return { type: "open-item", position: "first" };
    case "ArrowUp":
      return { type: "open-item", position: "last" };
    case "ArrowRight":
      return { type: "move", delta: 1 };
    case "ArrowLeft":
      return { type: "move", delta: -1 };
    default:
      return null;
  }
}

/**
 * ドロップダウン内の keydown イベントから実行すべき操作を解決する
 *
 * @param key KeyboardEvent.key
 * @param activeIndex 現在フォーカス中の項目インデックス（未一致時は -1）
 * @param itemCount 有効な項目数
 */
export function resolveDropdownKeyAction(
  key: string,
  activeIndex: number,
  itemCount: number,
): DropdownKeyAction | null {
  const index = resolveDropdownFocusIndex(key, activeIndex, itemCount);
  if (index !== null) {
    return { type: "focus-index", index };
  }
  switch (key) {
    case "ArrowRight":
      return { type: "move", delta: 1 };
    case "ArrowLeft":
      return { type: "move", delta: -1 };
    default:
      return null;
  }
}
