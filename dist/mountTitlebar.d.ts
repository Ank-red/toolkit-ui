import type { MountedTitlebar, MountTitlebarOptions } from "./core/types.js";
/**
 * シンプルな TypeScript 関数 1 呼び出しで汎用アプリタイトルバーをマウントする
 *
 * SSR などの非 DOM 環境（`document` 不在時）では例外を投げず無操作ハンドルを返す。
 *
 * @param options タイトルバー設定とマウント先オプション
 * @returns 動的更新（update）および破棄（destroy）を行うハンドル
 */
export declare function mountTitlebar(
  options: MountTitlebarOptions,
): MountedTitlebar;
