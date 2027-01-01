/** View Transitions API による画面切替トランジション共通ヘルパー（Svelte 非依存） */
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
export declare function runViewTransition(
  update: () => void,
  options?: RunViewTransitionOptions,
): void;
