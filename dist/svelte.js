import { flushSync, mount, unmount } from "svelte";
import BarTitle from "./components/BarTitle.svelte";
import { runViewTransition as runCoreViewTransition } from "./core/viewTransition.js";
import { createTitlebarPropsBox } from "./states/titlebarMountState.svelte.js";

export { BarTitle };
export { default as Dialog } from "./components/Dialog.svelte";
export { default as FieldDropdown } from "./components/FieldDropdown.svelte";
export { default as SettingsAboutPanel } from "./components/SettingsAboutPanel.svelte";
export { default as SettingsDialog } from "./components/SettingsDialog.svelte";
export { default as SettingsUpdatePanel } from "./components/SettingsUpdatePanel.svelte";
export { TitlebarState } from "./states/titlebarState.svelte.js";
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
      unmount(instance);
    },
  };
}
export function runViewTransition(update, options) {
  runCoreViewTransition(update, {
    ...options,
    onFlush: options?.onFlush ?? flushSync,
  });
}
