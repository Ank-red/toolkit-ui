#!/usr/bin/env bun
/**
 * `@ankred/toolkit-ui` 公開用 ESM・Svelte・型定義パッケージビルダー (`dist/`)
 *
 * `@ankred/toolkit-dev/svelteExports` の共通ビルダーへ委譲し、 Props 型は
 * `src/core/svelteComponentProps.ts` を単一正本として検証する。
 */

import path from "node:path";
import { verifyDistExportsSync } from "@ankred/toolkit-dev/packageVerify";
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
      "[非推奨: aquarim/svelte の BarTitle へ移行してください] Tauri / PWA Window Controls Overlay / 通常ブラウザ対応の汎用アプリタイトルバー",
  },
  {
    name: "Dialog",
    propsName: "DialogProps",
    description:
      "[非推奨: aquarim/svelte の Dialog へ移行してください] 背景クリック閉じ・Escape 制御・サイズ切替・狭幅全画面化を備えた汎用モーダルダイアログ",
  },
  {
    name: "FieldDropdown",
    propsName: "FieldDropdownProps",
    description:
      "[非推奨: aquarim/svelte の Select へ移行してください] ダイアログ内クリップを回避するポータル対応の BeerCSS v5 カスタムドロップダウン",
  },
  {
    name: "SettingsDialog",
    propsName: "SettingsDialogProps",
    description:
      "[非推奨: aquarim/svelte の SettingsDialog へ移行してください] 単一 DOM 構造で PC 2 ペイン／モバイル 1 画面遷移を切り替える共通設定ダイアログ",
  },
  {
    name: "SettingsAboutPanel",
    propsName: "SettingsAboutPanelProps",
    description:
      "[非推奨: aquarim/svelte の AboutPanel へ移行してください] アプリ名・バージョン・ライセンス・変更履歴を表示する共通ソフトウェア情報パネル",
  },
  {
    name: "SettingsUpdatePanel",
    propsName: "SettingsUpdatePanelProps",
    description:
      "[非推奨: aquarim/svelte の UpdatePanel へ移行してください] 安定版・プレリリース版・LTS 版の 3 チャンネルに対応した共通ソフトウェア更新パネル",
  },
];

const SVELTE_ENTRY_EXTRA_DTS = `export type { RunViewTransitionOptions } from "./core/viewTransition.js";
/** @deprecated 後継の aquarim/svelte (mountTitlebar / BarTitle) へ移行してください。 */
export declare function mountTitlebar(
  options: MountTitlebarOptions,
): MountedTitlebar;
/** @deprecated 後継の aquarim/svelte (runViewTransition) へ移行してください。 */
export declare function runViewTransition(
  update: () => void,
  options?: RunViewTransitionOptions,
): void;
export {
  TitlebarState,
  type TitlebarMountOptions,
  type TitlebarStateOptions,
} from "./states/titlebarState.svelte.js";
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
      svelteEntryExtraTypeImports: ["MountedTitlebar", "MountTitlebarOptions"],
      svelteEntryExtraDts: SVELTE_ENTRY_EXTRA_DTS,
      excludedFiles: new Set(),
      copyCssFiles: true,
    },
    options,
  );
}

if (import.meta.main) {
  try {
    const rootDir = path.resolve(import.meta.dir, "..");
    if (Bun.argv.slice(2).includes("--check")) {
      const expectedFiles = await buildToolkitUiExports(rootDir, {
        write: false,
        format: true,
      });
      const verified = verifyDistExportsSync({
        rootDir,
        expectedFiles,
      });
      console.log(
        `✅ 公開用パッケージ成果物の同期確認 OK (dist/: ${verified.files.length} ファイル)`,
      );
    } else {
      const outputs = await buildToolkitUiExports(rootDir);
      const count = Object.keys(outputs).length;
      console.log(
        `✅ 公開用パッケージ成果物を生成しました (dist/: ${count} ファイル)`,
      );
    }
  } catch (err) {
    console.error(
      `[build:exports][エラー] ${err instanceof Error ? err.message : String(err)}`,
    );
    process.exit(1);
  }
}
