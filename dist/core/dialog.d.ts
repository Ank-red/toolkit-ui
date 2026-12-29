/** 汎用モーダルダイアログの純粋補助ロジック */
/** モーダルダイアログが狭幅（モバイル全画面切替）扱いになる幅しきい値（px） */
export declare const DIALOG_MOBILE_BREAKPOINT_PX = 760;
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
export declare function resolveDialogClosedBy(
  dismissible: boolean,
): DialogClosedBy;
/**
 * ポインタ座標がダイアログ本体の描画矩形の外側（背景領域）にあるか判定する
 *
 * 境界線上（`rect.left` / `rect.right` / `rect.top` / `rect.bottom` と一致）は内側とみなす。
 *
 * @param clientX ポインタのビューポート X 座標
 * @param clientY ポインタのビューポート Y 座標
 * @param rect ダイアログ要素の `getBoundingClientRect()` 相当値
 */
export declare function isPointerOutsideDialogRect(
  clientX: number,
  clientY: number,
  rect: DialogRectLike,
): boolean;
/**
 * 実行環境のブラウザがネイティブ `<dialog
 * closedby>`（`HTMLDialogElement.prototype.closedBy`）に対応しているか判定する
 *
 * @param proto 検証対象プロトタイプ（既定: `HTMLDialogElement.prototype`）
 */
export declare function supportsNativeDialogClosedBy(
  proto?: object | null,
): boolean;
