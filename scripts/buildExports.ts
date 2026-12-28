#!/usr/bin/env bun
/**
 * `@ankred/toolkit-ui` 公開用 ESM・Svelte・型定義パッケージビルダー (`dist/`)
 *
 * `@ankred/toolkit-dev/svelteExports` の共通ビルダーへ委譲し、 Props 型は
 * `src/core/svelteComponentProps.ts` を単一正本として検証する。
 */

import path from "node:path";
import type {
  BuildSvelteExportsOptions,
  SvelteComponentExportSpec,
} from "@ankred/toolkit-dev/svelteExports";
import { buildSvelteLibraryExports } from "@ankred/toolkit-dev/svelteExports";
import { compile, compileModule } from "svelte/compiler";

/** `buildToolkitUiExports` のオプション */
export type BuildExportsOptions = BuildSvelteExportsOptions;

const SVELTE_COMPONENT_SPECS: readonly SvelteComponentExportSpec[] = [
  {
    name: "BarTitle",
    propsName: "BarTitleProps",
    description:
      "Tauri / PWA Window Controls Overlay / 通常ブラウザ対応の汎用アプリタイトルバー",
  },
  {
    name: "SettingsDialog",
    propsName: "SettingsDialogProps",
    description:
      "単一 DOM 構造で PC 2 ペイン／モバイル 1 画面遷移を切り替える共通設定ダイアログ",
  },
  {
    name: "SettingsAboutPanel",
    propsName: "SettingsAboutPanelProps",
    description:
      "アプリ名・バージョン・ライセンス・変更履歴を表示する共通ソフトウェア情報パネル",
  },
];

const SVELTE_ENTRY_EXTRA_DTS = `export {
  runViewTransition,
  type RunViewTransitionOptions,
} from "./core/viewTransition.js";
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.js";
export type {
  CaptionControlsVisibility,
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
} from "./core/types.js";`;

/**
 * `src/` から公開用 `dist/`（純粋 ESM JS・Runes `.svelte.js`・TS 除去済み
 * `.svelte`・`.d.ts`）を生成する
 */
export async function buildToolkitUiExports(
  rootDir: string = path.resolve(import.meta.dir, ".."),
  options: BuildExportsOptions = {},
): Promise<Record<string, string>> {
  return buildSvelteLibraryExports(
    {
      rootDir,
      packageLabel: "toolkit-ui",
      compiler: { compile, compileModule },
      componentSpecs: SVELTE_COMPONENT_SPECS,
      propsSourceModule: "core/svelteComponentProps",
      svelteEntryExtraDts: SVELTE_ENTRY_EXTRA_DTS,
      copyCssFiles: true,
    },
    options,
  );
}

if (import.meta.main) {
  try {
    const outputs = await buildToolkitUiExports();
    const count = Object.keys(outputs).length;
    console.log(
      `✅ 公開用パッケージ成果物を生成しました (dist/: ${count} ファイル)`,
    );
  } catch (err) {
    console.error(
      `[build:exports][エラー] ${err instanceof Error ? err.message : String(err)}`,
    );
    process.exit(1);
  }
}
