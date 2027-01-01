/** View Transitions API による画面切替トランジション共通ヘルパー（Svelte 非依存） */

interface ViewTransitionDocument {
  startViewTransition?: (update: () => void) => unknown;
}

/** `runViewTransition` の動作オプション */
export interface RunViewTransitionOptions {
  /** アプリ設定で動きを減らしている場合は `true` */
  readonly reduceMotion?: boolean;
  /** `update()` 実行直後に DOM を同期確定させるコールバック（Svelte の `flushSync` 等） */
  readonly onFlush?: () => void;
}

/**
 * 画面の切り替えを View Transitions API で滑らかに表示する
 *
 * 非対応ブラウザ・OS の `prefers-reduced-motion`・`options.reduceMotion` 有効時は、
 * アニメーションを省略して即座に `update()` を実行する。
 */
export function runViewTransition(
  update: () => void,
  options?: RunViewTransitionOptions,
): void {
  const doc =
    typeof document === "undefined"
      ? undefined
      : (document as unknown as ViewTransitionDocument);
  const prefersReducedMotion =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (
    !doc ||
    typeof doc.startViewTransition !== "function" ||
    prefersReducedMotion ||
    options?.reduceMotion
  ) {
    update();
    return;
  }

  doc.startViewTransition(() => {
    update();
    options?.onFlush?.();
  });
}
