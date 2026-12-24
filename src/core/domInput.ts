/** キーボードショートカット・フォーカス制御向け DOM 入力判定ヘルパー */

const EDITABLE_TAG_NAMES: ReadonlySet<string> = new Set([
  "INPUT",
  "TEXTAREA",
  "SELECT",
]);

/**
 * イベント発生元がテキスト入力などの編集可能要素か判定する
 *
 * @param target 判定対象の `EventTarget`
 * @returns `input` / `textarea` / `select` または `contenteditable` 要素内であれば `true`
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") {
    return false;
  }

  const candidate = target as {
    readonly tagName?: unknown;
    readonly isContentEditable?: unknown;
    readonly getAttribute?: (name: string) => string | null;
    readonly closest?: (selector: string) => unknown;
  };

  if (
    typeof candidate.tagName === "string" &&
    EDITABLE_TAG_NAMES.has(candidate.tagName.toUpperCase())
  ) {
    return true;
  }

  if (candidate.isContentEditable === true) {
    return true;
  }

  if (typeof candidate.getAttribute === "function") {
    const attr = candidate.getAttribute("contenteditable");
    if (attr !== null && attr.toLowerCase() !== "false") {
      return true;
    }
  }

  if (typeof candidate.closest === "function") {
    return Boolean(
      candidate.closest('[contenteditable]:not([contenteditable="false"])'),
    );
  }

  return false;
}
