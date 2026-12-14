import { mount, unmount } from "svelte";
import type {
  MountedTitlebar,
  MountTitlebarOptions,
  TitlebarOptions,
} from "../core/types.ts";
import { createTitlebarPropsBox } from "../states/titlebarMountState.svelte.ts";
import BarTitle from "./BarTitle.svelte";

/**
 * シンプルな TypeScript 関数 1 呼び出しで汎用アプリタイトルバーをマウントする
 * @param options タイトルバー設定とマウント先オプション
 * @returns 動的更新（update）および破棄（destroy）を行うハンドル
 */
export function mountTitlebar(options: MountTitlebarOptions): MountedTitlebar {
  const { target, anchor, ...titlebarOptions } = options;
  const host = target ?? document.body;
  const propsBox = createTitlebarPropsBox(titlebarOptions);

  const instance = mount(BarTitle, {
    target: host,
    anchor:
      anchor === undefined
        ? (host.firstChild ?? undefined)
        : (anchor ?? undefined),
    props: propsBox,
  });

  let destroyed = false;

  return {
    update(next: Partial<TitlebarOptions>): void {
      if (destroyed) {
        return;
      }
      Object.assign(propsBox, next);
    },
    destroy(): void {
      if (destroyed) {
        return;
      }
      destroyed = true;
      void unmount(instance);
    },
  };
}
