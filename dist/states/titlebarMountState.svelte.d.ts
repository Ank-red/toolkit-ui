/**
 * `mountTitlebar` 用リアクティブマウントオプションの保持状態（Svelte 5 Runes）
 */
import type { TitlebarOptions } from "../core/types.js";
/**
 * mountTitlebar() で BarTitle コンポーネントへ渡すリアクティブ Props ボックスを生成する
 */
export declare function createTitlebarPropsBox(
  initial: TitlebarOptions,
): TitlebarOptions;
