import { describe, expect, test } from "bun:test";
import { registerSvelteRunesTestLoader } from "@ankred/toolkit-dev/testing";
import { compileModule } from "svelte/compiler";
import {
  isInsideMenuRoot,
  isMenuSeparator,
  resolveAdjacentMenuId,
  resolveDropdownFocusIndex,
  resolveDropdownKeyAction,
  resolveMenuTriggerKeyAction,
  resolveTabbableMenuId,
} from "../src/core/titlebarMenu.ts";
import type { TitlebarMenu } from "../src/core/types.ts";

registerSvelteRunesTestLoader(compileModule);

const SAMPLE_MENUS: readonly TitlebarMenu[] = [
  { id: "file", label: "ファイル", items: [] },
  { id: "edit", label: "編集", disabled: true, items: [] },
  { id: "view", label: "表示", items: [] },
  { id: "help", label: "ヘルプ", items: [] },
];

describe("titlebarMenu", () => {
  test("区切り線エントリ判定", () => {
    expect(isMenuSeparator({ kind: "separator" })).toBe(true);
    expect(isMenuSeparator({ id: "open", label: "開く" })).toBe(false);
  });

  test("無効メニューをスキップした前後循環移動", () => {
    expect(resolveAdjacentMenuId(SAMPLE_MENUS, "file", 1)).toBe("view");
    expect(resolveAdjacentMenuId(SAMPLE_MENUS, "file", -1)).toBe("help");
    expect(resolveAdjacentMenuId(SAMPLE_MENUS, "help", 1)).toBe("file");
    expect(resolveAdjacentMenuId(SAMPLE_MENUS, "missing", 1)).toBe("file");
    expect(resolveAdjacentMenuId([], "file", 1)).toBeNull();
    expect(
      resolveAdjacentMenuId(
        [{ id: "only", label: "無効", disabled: true, items: [] }],
        "only",
        1,
      ),
    ).toBeNull();
  });

  test("ドロップダウン内フォーカス移動インデックス計算", () => {
    expect(resolveDropdownFocusIndex("ArrowDown", -1, 3)).toBe(0);
    expect(resolveDropdownFocusIndex("ArrowDown", 2, 3)).toBe(0);
    expect(resolveDropdownFocusIndex("ArrowUp", 0, 3)).toBe(2);
    expect(resolveDropdownFocusIndex("ArrowUp", 2, 3)).toBe(1);
    expect(resolveDropdownFocusIndex("Home", 2, 3)).toBe(0);
    expect(resolveDropdownFocusIndex("End", 0, 3)).toBe(2);
    expect(resolveDropdownFocusIndex("ArrowDown", 0, 0)).toBeNull();
    expect(resolveDropdownFocusIndex("Enter", 0, 3)).toBeNull();
  });

  test("トリガーおよびドロップダウンのキー操作解決", () => {
    expect(resolveMenuTriggerKeyAction("ArrowDown")).toEqual({
      type: "open-item",
      position: "first",
    });
    expect(resolveMenuTriggerKeyAction("ArrowUp")).toEqual({
      type: "open-item",
      position: "last",
    });
    expect(resolveMenuTriggerKeyAction("ArrowRight")).toEqual({
      type: "move",
      delta: 1,
    });
    expect(resolveMenuTriggerKeyAction("ArrowLeft")).toEqual({
      type: "move",
      delta: -1,
    });
    expect(resolveMenuTriggerKeyAction("Tab")).toBeNull();

    expect(resolveDropdownKeyAction("Home", 2, 4)).toEqual({
      type: "focus-index",
      index: 0,
    });
    expect(resolveDropdownKeyAction("ArrowLeft", 1, 4)).toEqual({
      type: "move",
      delta: -1,
    });
    expect(resolveDropdownKeyAction("ArrowRight", 1, 4)).toEqual({
      type: "move",
      delta: 1,
    });
    expect(resolveDropdownKeyAction("Escape", 1, 4)).toBeNull();
  });

  test("単一 Tab ストップ対象メニュー ID の解決", () => {
    expect(resolveTabbableMenuId(SAMPLE_MENUS, "view", "help")).toBe("view");
    expect(resolveTabbableMenuId(SAMPLE_MENUS, "edit", "help")).toBe("help");
    expect(resolveTabbableMenuId(SAMPLE_MENUS, null, "help")).toBe("help");
    expect(resolveTabbableMenuId(SAMPLE_MENUS, null, "edit")).toBe("file");
    expect(resolveTabbableMenuId(SAMPLE_MENUS, "missing", "missing")).toBe(
      "file",
    );
    expect(resolveTabbableMenuId([], "file", "view")).toBeNull();
    expect(
      resolveTabbableMenuId(
        [{ id: "only", label: "無効", disabled: true, items: [] }],
        "only",
        "only",
      ),
    ).toBeNull();
  });

  test("isInsideMenuRoot が指定インスタンスのメニューバー境界を厳密判定する", () => {
    const globalObj = globalThis as {
      Node?: typeof Node;
      Element?: typeof Element;
    };
    const originalNode = globalObj.Node;
    const originalElement = globalObj.Element;

    class FakeNode {}
    class FakeElement extends FakeNode {
      closest(selector: string): Element | null {
        return selector === "[data-ank-titlebar-menu-root]"
          ? (this as unknown as Element)
          : null;
      }
    }

    globalObj.Node = FakeNode as unknown as typeof Node;
    globalObj.Element = FakeElement as unknown as typeof Element;
    try {
      const ownItem = new FakeElement();
      const otherBarItem = new FakeElement();
      const ownMenuRoot = {
        contains(target: unknown): boolean {
          return target === ownItem;
        },
      } as unknown as Element;

      expect(
        isInsideMenuRoot(ownItem as unknown as EventTarget, ownMenuRoot),
      ).toBe(true);
      expect(
        isInsideMenuRoot(otherBarItem as unknown as EventTarget, ownMenuRoot),
      ).toBe(false);
      expect(isInsideMenuRoot(null, ownMenuRoot)).toBe(false);
      expect(isInsideMenuRoot(otherBarItem as unknown as EventTarget)).toBe(
        true,
      );
    } finally {
      if (originalNode === undefined) {
        delete globalObj.Node;
      } else {
        globalObj.Node = originalNode;
      }
      if (originalElement === undefined) {
        delete globalObj.Element;
      } else {
        globalObj.Element = originalElement;
      }
    }
  });

  test("TitlebarState のメニュー排他切替と各操作時の自動閉鎖", async () => {
    const { TitlebarState } =
      await import("../src/states/titlebarState.svelte.ts");
    const state = new TitlebarState();

    // 未展開時はホバーしても開かない
    state.hoverMenu("file");
    expect(state.openMenuId).toBeNull();

    // クリック展開と同一メニュー再クリック閉鎖
    state.toggleMenu("file");
    expect(state.openMenuId).toBe("file");

    // 展開中のホバーで単一メニューへ排他的に切り替わる
    state.hoverMenu("view");
    expect(state.openMenuId).toBe("view");
    state.hoverMenu("view");
    expect(state.openMenuId).toBe("view");

    // 同一メニュートグルで閉じる
    state.toggleMenu("view");
    expect(state.openMenuId).toBeNull();

    // 明示展開からの各操作で確実に閉じる
    state.openMenu("help");
    expect(state.openMenuId).toBe("help");
    state.closeMenu();
    expect(state.openMenuId).toBeNull();

    const globalObj = globalThis as { Element?: typeof Element };
    const originalElement = globalObj.Element;
    globalObj.Element = class FakeElement {} as unknown as typeof Element;
    try {
      state.openMenu("file");
      state.startDrag({
        button: 0,
        detail: 1,
        target: null,
      } as unknown as MouseEvent);
      expect(state.openMenuId).toBeNull();
    } finally {
      if (originalElement === undefined) {
        delete globalObj.Element;
      } else {
        globalObj.Element = originalElement;
      }
    }

    state.openMenu("file");
    state.minimize();
    expect(state.openMenuId).toBeNull();

    state.openMenu("file");
    state.close();
    expect(state.openMenuId).toBeNull();
  });

  test("メニュー項目のキーボードショートカット照合と入力欄フォーカス保護", async () => {
    const { findMatchingMenuShortcutItem, matchesMenuShortcut } =
      await import("../src/core/titlebarMenu.ts");
    let saved = 0;
    const menus = [
      {
        id: "file",
        label: "ファイル",
        items: [
          {
            id: "save",
            label: "保存",
            shortcut: "Ctrl+S",
            onSelect: () => {
              saved += 1;
            },
          },
          {
            id: "search",
            label: "検索",
            shortcut: "/",
            onSelect: () => {},
          },
        ],
      },
    ];

    expect(matchesMenuShortcut({ key: "s", ctrlKey: true }, "Ctrl+S")).toBe(
      true,
    );
    expect(matchesMenuShortcut({ key: "S", metaKey: true }, "Ctrl+S")).toBe(
      true,
    );
    expect(
      matchesMenuShortcut(
        { key: "s", ctrlKey: true, isComposing: true },
        "Ctrl+S",
      ),
    ).toBe(false);
    expect(
      matchesMenuShortcut(
        {
          key: "/",
          target: { tagName: "INPUT" } as unknown as EventTarget,
        },
        "/",
      ),
    ).toBe(false);

    const hit = findMatchingMenuShortcutItem(menus, {
      key: "s",
      ctrlKey: true,
    });
    expect(hit?.id).toBe("save");
    hit?.onSelect?.();
    expect(saved).toBe(1);
  });
});
