/** 汎用モーダルダイアログの純粋補助ロジック */

/** モーダルダイアログが狭幅（モバイル全画面切替）扱いになる幅しきい値（px） */
export const DIALOG_MOBILE_BREAKPOINT_PX = 760;

/** ネイティブ `<dialog closedby>` 属性の許可値 */
export type DialogClosedBy = "any" | "closerequest" | "none";

/** ダイアログ矩形の最小インターフェース（テスト容易化用） */
export interface DialogRectLike {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

/**
 * 閉鎖可否フラグから `<dialog closedby>` 属性値を解決する
 *
 * @param dismissible 背景クリックおよび Escape による閉鎖を許可するか
 */
export function resolveDialogClosedBy(dismissible: boolean): DialogClosedBy {
  return dismissible ? "any" : "none";
}

/**
 * ポインタ座標がダイアログ本体の描画矩形の外側（背景領域）にあるか判定する
 *
 * 境界線上（`rect.left` / `rect.right` / `rect.top` / `rect.bottom` と一致）は内側とみなす。
 *
 * @param clientX ポインタのビューポート X 座標
 * @param clientY ポインタのビューポート Y 座標
 * @param rect ダイアログ要素の `getBoundingClientRect()` 相当値
 */
export function isPointerOutsideDialogRect(
  clientX: number,
  clientY: number,
  rect: DialogRectLike,
): boolean {
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  );
}

/**
 * 実行環境のブラウザがネイティブ `<dialog
 * closedby>`（`HTMLDialogElement.prototype.closedBy`）に対応しているか判定する
 *
 * @param proto 検証対象プロトタイプ（既定: `HTMLDialogElement.prototype`）
 */
export function supportsNativeDialogClosedBy(proto?: object | null): boolean {
  if (proto !== undefined) {
    return proto !== null && "closedBy" in proto;
  }
  return (
    typeof HTMLDialogElement !== "undefined" &&
    "closedBy" in HTMLDialogElement.prototype
  );
}
