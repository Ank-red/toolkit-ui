import { describe, expect, test } from "bun:test";
import {
  DIALOG_MOBILE_BREAKPOINT_PX,
  isPointerOutsideDialogRect,
  resolveDialogClosedBy,
  supportsNativeDialogClosedBy,
} from "../src/core/dialog.ts";
import { SETTINGS_DIALOG_BREAKPOINT_PX } from "../src/core/settingsDialog.ts";

describe("dialog 補助ロジック", () => {
  test("モバイル全画面切替しきい値が SettingsDialog と一致すること", () => {
    expect(DIALOG_MOBILE_BREAKPOINT_PX).toBe(760);
    expect(DIALOG_MOBILE_BREAKPOINT_PX).toBe(SETTINGS_DIALOG_BREAKPOINT_PX);
  });

  test("dismissible から closedby 属性値を解決できること", () => {
    expect(resolveDialogClosedBy(true)).toBe("any");
    expect(resolveDialogClosedBy(false)).toBe("none");
  });

  test("ポインタ座標のダイアログ矩形内外判定が境界値を含め正確であること", () => {
    const rect = { top: 50, right: 900, bottom: 750, left: 200 };

    // 内側・境界線上はすべて内側扱い（誤閉鎖しない）
    expect(isPointerOutsideDialogRect(500, 400, rect)).toBe(false);
    expect(isPointerOutsideDialogRect(200, 50, rect)).toBe(false);
    expect(isPointerOutsideDialogRect(900, 750, rect)).toBe(false);
    expect(isPointerOutsideDialogRect(200, 750, rect)).toBe(false);
    expect(isPointerOutsideDialogRect(900, 50, rect)).toBe(false);

    // 上下左右それぞれ 1px 外側は背景領域として外側判定
    expect(isPointerOutsideDialogRect(199, 400, rect)).toBe(true);
    expect(isPointerOutsideDialogRect(901, 400, rect)).toBe(true);
    expect(isPointerOutsideDialogRect(500, 49, rect)).toBe(true);
    expect(isPointerOutsideDialogRect(500, 751, rect)).toBe(true);
  });

  test("HTMLDialogElement プロトタイプの closedBy 対応判定が機能すること", () => {
    expect(supportsNativeDialogClosedBy({ closedBy: "any" })).toBe(true);
    expect(supportsNativeDialogClosedBy({})).toBe(false);
    expect(supportsNativeDialogClosedBy(null)).toBe(false);
    // Bun 環境（DOM 不在時）でも例外を投げず boolean を返すこと
    expect(typeof supportsNativeDialogClosedBy()).toBe("boolean");
  });
});
