/** `runViewTransition` の動作オプション */
export interface RunViewTransitionOptions {
  /** アプリ設定で動きを減らしている場合は `true` */
  readonly reduceMotion?: boolean;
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
