const MENU_ROOT_SELECTOR = "[data-ank-titlebar-menu-root]";
const MENU_TRIGGER_SELECTOR = "[data-ank-menu-trigger]";
const MENU_DROPDOWN_SELECTOR = "[data-ank-menu-dropdown]";
const ENABLED_MENU_ITEM_SELECTOR = 'button[role="menuitem"]:not(:disabled)';
export function isMenuSeparator(entry) {
  return entry.kind === "separator";
}
export function isInsideMenuRoot(target, menuRoot) {
  if (menuRoot) {
    return target instanceof Node && menuRoot.contains(target);
  }
  return (
    target instanceof Element && Boolean(target.closest(MENU_ROOT_SELECTOR))
  );
}
export function findMenuTrigger(menuId, root) {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) {
    return null;
  }
  for (const el of scope.querySelectorAll(MENU_TRIGGER_SELECTOR)) {
    if (el.dataset["ankMenuTrigger"] === menuId) {
      return el;
    }
  }
  return null;
}
export function findMenuElements(menuId, root) {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) {
    return { trigger: null, items: [] };
  }
  const trigger = findMenuTrigger(menuId, scope);
  let dropdown = null;
  for (const el of scope.querySelectorAll(MENU_DROPDOWN_SELECTOR)) {
    if (el.dataset["ankMenuDropdown"] === menuId) {
      dropdown = el;
      break;
    }
  }
  const items = dropdown
    ? Array.from(dropdown.querySelectorAll(ENABLED_MENU_ITEM_SELECTOR))
    : [];
  return { trigger, items };
}
export function resolveTabbableMenuId(menus, openMenuId, preferredMenuId) {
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
export function resolveAdjacentMenuId(menus, currentMenuId, delta) {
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
export function resolveDropdownFocusIndex(key, activeIndex, itemCount) {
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
export function resolveMenuTriggerKeyAction(key) {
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
export function resolveDropdownKeyAction(key, activeIndex, itemCount) {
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
