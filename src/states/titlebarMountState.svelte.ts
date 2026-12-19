/**
 * `mountTitlebar` 用リアクティブマウントオプションの保持状態（Svelte 5 Runes）
 */
import type { TitlebarOptions } from "../core/types.ts";

/**
 * mountTitlebar() で BarTitle コンポーネントへ渡すリアクティブ Props ボックスを生成する
 */
export function createTitlebarPropsBox(
  initial: TitlebarOptions,
): TitlebarOptions {
  const propsBox = $state<TitlebarOptions>({ ...initial });
  return propsBox;
}
