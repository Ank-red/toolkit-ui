import { describe, expect, test } from "bun:test";
import {
  isMenuSeparator,
  resolveAdjacentMenuId,
  resolveDropdownFocusIndex,
  resolveDropdownKeyAction,
  resolveMenuTriggerKeyAction,
} from "../src/core/titlebarMenu.ts";
import type { TitlebarMenu } from "../src/core/types.ts";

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
});
