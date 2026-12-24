/** キーボードショートカット・フォーカス制御向け DOM 入力判定ヘルパー */
/**
 * イベント発生元がテキスト入力などの編集可能要素か判定する
 *
 * @param target 判定対象の `EventTarget`
 * @returns `input` / `textarea` / `select` または `contenteditable` 要素内であれば `true`
 */
export declare function isEditableTarget(target: EventTarget | null): boolean;
