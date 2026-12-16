import { mount, unmount } from "svelte";
import BarTitle from "./components/BarTitle.svelte";
import { createTitlebarPropsBox } from "./states/titlebarMountState.svelte.js";
/**
 * シンプルな TypeScript 関数 1 呼び出しで汎用アプリタイトルバーをマウントする
 *
 * SSR などの非 DOM 環境（`document` 不在時）では例外を投げず無操作ハンドルを返す。
 *
 * @param options タイトルバー設定とマウント先オプション
 * @returns 動的更新（update）および破棄（destroy）を行うハンドル
 */
export function mountTitlebar(options) {
  if (typeof document === "undefined") {
    return {
      update() {},
      destroy() {},
    };
  }
  const { target, anchor, ...titlebarOptions } = options;
  const host = target ?? document.body;
  if (!host) {
    throw new Error(
      "タイトルバーのマウント先要素が見つかりません（DOM 構築後に呼び出してください）",
    );
  }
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
    update(next) {
      if (destroyed) {
        return;
      }
      Object.assign(propsBox, next);
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      void unmount(instance);
    },
  };
}
