/**
 * `@ankred/toolkit-ui/svelte` Svelte 5 UI 公開エントリ
 *
 * @deprecated 本パッケージは非推奨です。後継の `aquarim/svelte`
 *   (https://github.com/Ank-red/aquarim) へ移行してください。
 * @packageDocumentation
 */

import { flushSync, mount, unmount } from "svelte";
import BarTitle from "./components/BarTitle.svelte";
import type {
  MountedTitlebar,
  MountTitlebarOptions,
  TitlebarOptions,
} from "./core/types.ts";
import type { RunViewTransitionOptions } from "./core/viewTransition.ts";
import { runViewTransition as runCoreViewTransition } from "./core/viewTransition.ts";
import { createTitlebarPropsBox } from "./states/titlebarMountState.svelte.ts";

export { BarTitle };
export { default as Dialog } from "./components/Dialog.svelte";
export { default as FieldDropdown } from "./components/FieldDropdown.svelte";
export { default as SettingsAboutPanel } from "./components/SettingsAboutPanel.svelte";
export { default as SettingsDialog } from "./components/SettingsDialog.svelte";
export { default as SettingsUpdatePanel } from "./components/SettingsUpdatePanel.svelte";
export type {
  BarTitleProps,
  DialogProps,
  FieldDropdownProps,
  SettingsAboutPanelProps,
  SettingsDialogProps,
  SettingsUpdatePanelProps,
} from "./core/svelteComponentProps.ts";
export type {
  CaptionControlsVisibility,
  DialogSize,
  FieldDropdownOption,
  FieldDropdownValue,
  MountedTitlebar,
  MountTitlebarOptions,
  ResolvedColorMode,
  RuntimePlatform,
  SettingsCategoryItem,
  SettingsChangelogRelease,
  SettingsLicenseItem,
  SettingsMobileView,
  ThemeMode,
  TitlebarAction,
  TitlebarAlign,
  TitlebarBadge,
  TitlebarMenu,
  TitlebarMenuEntry,
  TitlebarMenuItem,
  TitlebarMenuSeparator,
  TitlebarOptions,
  TitlebarPosition,
  TitlebarTone,
  TitlebarVisibility,
  TitlebarWindowAdapter,
} from "./core/types.ts";
export type { RunViewTransitionOptions };
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.ts";

/**
 * シンプルな TypeScript 関数 1 呼び出しで汎用アプリタイトルバーをマウントする
 *
 * SSR などの非 DOM 環境（`document` 不在時）では例外を投げず無操作ハンドルを返す。
 *
 * @deprecated 後継の `aquarim/svelte` (`mountTitlebar` / `BarTitle`) へ移行してください。
 * @param options タイトルバー設定とマウント先オプション
 * @returns 動的更新（update）および破棄（destroy）を行うハンドル
 */
export function mountTitlebar(options: MountTitlebarOptions): MountedTitlebar {
  if (typeof document === "undefined") {
    return {
      update(): void {},
      destroy(): void {},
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

/**
 * Svelte 5 の `flushSync()` を既定連携して画面切替を View Transitions API で実行する
 *
 * @deprecated 後継の `aquarim/svelte` (`runViewTransition`) へ移行してください。
 */
export function runViewTransition(
  update: () => void,
  options?: RunViewTransitionOptions,
): void {
  runCoreViewTransition(update, {
    ...options,
    onFlush: options?.onFlush ?? flushSync,
  });
}
