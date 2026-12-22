#!/usr/bin/env bun
/**
 * `@ankred/toolkit-ui` 公開用 ESM・Svelte・型定義パッケージビルダー (`dist/`)
 *
 * `node_modules/@ankred/toolkit-ui` 配下が Vite 6/7/8 (Rolldown Dependency Optimizer)・
 * Astro・`svelte-check`・`tsgo` (TypeScript 7) から直接読み込まれても TS 未変換エラーを
 * 一切起こさないよう、`src/` のライブラリソースから以下を自動生成・検証する:
 *   1. `.ts` -> `.js` + `.d.ts`（`Bun.Transpiler` + `tsc --emitDeclarationOnly`）
 *   2. `.svelte.ts` -> 純粋 JS + Runes の `.svelte.js` + `.svelte.d.ts`（`compileModule()` 検証付き）
 *   3. `.svelte` -> `<script>` から TS 除去済みの `.svelte` + `.svelte.d.ts`（`compile()` 検証付き）
 *
 * 生成と検証・整形はすべて一時ステージング領域で完結させ、全工程成功後にのみ `dist/` を
 * 差し替えることで、途中失敗時に既存の `dist/` が消滅・破損しない構造としている。
 */

import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { compile, compileModule } from "svelte/compiler";

/** `buildToolkitUiExports` のオプション */
export interface BuildExportsOptions {
  /** `dist/` へ実際に書き出すか（既定: `true`、`false` 時は一時領域で生成し内容を返す） */
  readonly write?: boolean;
  /** 生成後に `bun fmt` で整形するか（既定: `true`） */
  readonly format?: boolean;
}

/** プレイグラウンド専用でライブラリ公開対象から除外する `src/` 相対パス */
const PLAYGROUND_EXCLUDED_FILES = new Set([
  "main.ts",
  "App.svelte",
  "app.css",
  "app.d.ts",
]);

/** `BarTitleProps` の単一ソース型定義本体 */
const BAR_TITLE_PROPS_DTS = `/** BarTitle コンポーネントが受け取る Props */
export interface BarTitleProps extends TitlebarOptions {
  readonly leading?: Snippet;
  readonly center?: Snippet;
  readonly trailing?: Snippet;
}`;

/** `SettingsDialogProps` の単一ソース型定義本体 */
const SETTINGS_DIALOG_PROPS_DTS = `/** SettingsDialog コンポーネントが受け取る Props */
export interface SettingsDialogProps {
  /** ダイアログの開閉状態（双方向バインド対応、既定: \`false\`） */
  open?: boolean;
  /** 左ナビ（狭幅時は一覧画面）に表示するカテゴリ定義一覧 */
  readonly categories: readonly SettingsCategoryItem[];
  /** 現在選択中のカテゴリ ID（双方向バインド対応、未設定時は先頭カテゴリを自動選択） */
  activeCategoryId?: string;
  /** ダイアログ見出しタイトル（既定: \`"設定"\`） */
  readonly title?: string;
  /** ダイアログが閉じられた際の通知コールバック */
  readonly onClose?: () => void;
  /** 選択中カテゴリの内容を描画するスニペット */
  readonly panel: Snippet<[SettingsCategoryItem]>;
  /** ヘッダー右端（閉じるボタン左）に追加する任意アクションスニペット */
  readonly headerActions?: Snippet;
}`;

/** `SettingsAboutPanelProps` の単一ソース型定義本体 */
const SETTINGS_ABOUT_PANEL_PROPS_DTS = `/** SettingsAboutPanel コンポーネントが受け取る Props */
export interface SettingsAboutPanelProps {
  /** アプリケーション表示名 */
  readonly appName: string;
  /** バージョン文字列（例: \`"1.2.0"\` または \`"v1.2.0"\`） */
  readonly version: string;
  /** アプリケーション概要説明 */
  readonly description?: string;
  /** ライセンス表記ラベル（例: \`"MPL-2.0"\`） */
  readonly license?: string;
  /** ライセンスリンク URL */
  readonly licenseUrl?: string;
  /** 著者・開発元名称 */
  readonly author?: string;
  /** 著者・開発元リンク URL */
  readonly authorUrl?: string;
  /** リポジトリ URL */
  readonly repositoryUrl?: string;
  /** リポジトリリンクの表示ラベル（既定: \`"リポジトリ"\`） */
  readonly repositoryLabel?: string;
  /** Material Symbols アイコン名（\`iconSrc\` 未指定時に表示） */
  readonly icon?: string;
  /** アプリアイコン画像 URL */
  readonly iconSrc?: string;
  /** アプリアイコン画像の代替テキスト（装飾用途では既定 \`""\`） */
  readonly iconAlt?: string;
  /** サードパーティ等のライセンス表記一覧 */
  readonly licenses?: readonly SettingsLicenseItem[];
  /** バージョン別の変更履歴一覧 */
  readonly changelog?: readonly SettingsChangelogRelease[];
  /** 変更履歴に \`dev\` カテゴリを含めるか（既定: \`false\`） */
  readonly includeDevCommits?: boolean;
  /** アップデート状態・更新ボタン領域を描画する任意スニペット */
  readonly updateSection?: Snippet;
}`;

/** 公開 Svelte コンポーネントの型定義生成仕様テーブル */
interface SvelteComponentDtsSpec {
  readonly name: string;
  readonly propsName: string;
  readonly propsDts: string;
  readonly typeImports: string;
}

const SVELTE_COMPONENT_SPECS: readonly SvelteComponentDtsSpec[] = [
  {
    name: "BarTitle",
    propsName: "BarTitleProps",
    propsDts: BAR_TITLE_PROPS_DTS,
    typeImports: "TitlebarOptions",
  },
  {
    name: "SettingsDialog",
    propsName: "SettingsDialogProps",
    propsDts: SETTINGS_DIALOG_PROPS_DTS,
    typeImports: "SettingsCategoryItem",
  },
  {
    name: "SettingsAboutPanel",
    propsName: "SettingsAboutPanelProps",
    propsDts: SETTINGS_ABOUT_PANEL_PROPS_DTS,
    typeImports: "SettingsChangelogRelease, SettingsLicenseItem",
  },
];

function createComponentDts(spec: SvelteComponentDtsSpec): string {
  return `import type { Component, Snippet } from "svelte";
import type { ${spec.typeImports} } from "../core/types.js";

${spec.propsDts}

declare const ${spec.name}: Component<${spec.propsName}>;
export default ${spec.name};
`;
}

/** `@ankred/toolkit-ui/svelte` 公開サブパス用の純粋 `.d.ts`（`.svelte` 解決非依存） */
const SVELTE_ENTRY_DTS = `import type { Component, Snippet } from "svelte";
import type {
  SettingsCategoryItem,
  SettingsChangelogRelease,
  SettingsLicenseItem,
  TitlebarOptions,
} from "./core/types.js";

${BAR_TITLE_PROPS_DTS}

${SETTINGS_DIALOG_PROPS_DTS}

${SETTINGS_ABOUT_PANEL_PROPS_DTS}

/** Tauri / PWA Window Controls Overlay / 通常ブラウザ対応の汎用アプリタイトルバー */
export declare const BarTitle: Component<BarTitleProps>;

/** 単一 DOM 構造で PC 2 ペイン／モバイル 1 画面遷移を切り替える共通設定ダイアログ */
export declare const SettingsDialog: Component<SettingsDialogProps>;

/** アプリ名・バージョン・ライセンス・変更履歴を表示する共通ソフトウェア情報パネル */
export declare const SettingsAboutPanel: Component<SettingsAboutPanelProps>;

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
} from "./core/types.js";
`;

/** `.d.ts` 生成時のみ使用する最小 Svelte 5 Runes / BeerCSS 仮想アンビエント宣言 */
const VIRTUAL_AMBIENT_DTS = `declare function $state<T>(initial: T): T;
declare function ui(selector?: string, ...args: unknown[]): unknown;
`;

const tsTranspiler = new Bun.Transpiler({
  loader: "ts",
});

function toPosix(p: string): string {
  return p.split(path.sep).join("/");
}

/** 相対インポート／エクスポートの `.ts` / `.svelte.ts` 拡張子を `.js` / `.svelte.js` へ書き換える */
function rewriteRelativeTsExtensions(code: string): string {
  return code
    .replace(/(from\s+["']\.[^"']+)\.svelte\.ts(["'])/g, "$1.svelte.js$2")
    .replace(/(from\s+["']\.[^"']+)\.ts(["'])/g, "$1.js$2")
    .replace(
      /(import\s*\(\s*["']\.[^"']+)\.svelte\.ts(["']\s*\))/g,
      "$1.svelte.js$2",
    )
    .replace(/(import\s*\(\s*["']\.[^"']+)\.ts(["']\s*\))/g, "$1.js$2");
}

function transpileTypeScriptToJs(source: string, fileName: string): string {
  try {
    const js = tsTranspiler.transformSync(source);
    return rewriteRelativeTsExtensions(js.replace(/\r\n/g, "\n"));
  } catch (err) {
    throw new Error(
      `${fileName} のトランスパイルに失敗しました: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

function stripTsFromSvelteComponent(source: string, fileName: string): string {
  const normalized = source.replace(/\r\n/g, "\n");
  const scriptPattern =
    /<script(\s[^>]*?\blang=["']ts["'][^>]*)>([\s\S]*?)<\/script>/g;

  const transformed = normalized.replace(
    scriptPattern,
    (_fullMatch, rawAttrs: string, scriptBody: string) => {
      const cleanedAttrs = rawAttrs
        .replace(/\s*\blang=["']ts["']/g, "")
        .trimEnd();
      const jsBody = transpileTypeScriptToJs(scriptBody, `${fileName}.ts`);
      return `<script${cleanedAttrs}>\n${jsBody.trimEnd()}\n</script>`;
    },
  );

  // 変換結果が TS プリプロセッサなしでそのまま Svelte 5 コンパイル可能か検証
  try {
    compile(transformed, {
      filename: fileName,
      generate: "client",
    });
  } catch (err) {
    const detail =
      err && typeof err === "object" && "frame" in err
        ? `${err instanceof Error ? err.message : String(err)}\n${String((err as { frame?: unknown }).frame ?? "")}`
        : err instanceof Error
          ? err.message
          : String(err);
    throw new Error(
      `${fileName} の Svelte コンパイルに失敗しました:\n${detail}`,
    );
  }

  return transformed;
}

function collectLibraryFiles(
  srcDir: string,
  currentDir: string = srcDir,
): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
    const absPath = path.join(currentDir, entry.name);
    const relPosix = toPosix(path.relative(srcDir, absPath));
    if (entry.isDirectory()) {
      results.push(...collectLibraryFiles(srcDir, absPath));
      continue;
    }
    if (PLAYGROUND_EXCLUDED_FILES.has(relPosix)) {
      continue;
    }
    if (
      relPosix.endsWith(".ts") ||
      relPosix.endsWith(".svelte") ||
      relPosix.endsWith(".css")
    ) {
      results.push(relPosix);
    }
  }
  return results.sort();
}

function collectAllFilesRecursive(
  baseDir: string,
  currentDir: string = baseDir,
): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
    const absPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectAllFilesRecursive(baseDir, absPath));
    } else {
      results.push(toPosix(path.relative(baseDir, absPath)));
    }
  }
  return results.sort();
}

/**
 * ローカル `tsc` CLI（TypeScript 6 / TypeScript 7 ネイティブ両対応）で `.d.ts` を生成する
 */
function emitDeclarationFiles(
  rootDir: string,
  srcDir: string,
  tsRelPaths: readonly string[],
  stageDir: string,
  outDir: string,
): void {
  const dtsSrcDir = path.join(stageDir, "src-dts");
  const dtsOutDir = path.join(stageDir, "dts-out");
  mkdirSync(dtsSrcDir, { recursive: true });
  mkdirSync(dtsOutDir, { recursive: true });

  for (const rel of tsRelPaths) {
    const dest = path.resolve(dtsSrcDir, rel);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(
      dest,
      readFileSync(path.resolve(srcDir, rel), "utf8"),
      "utf8",
    );
  }

  writeFileSync(
    path.resolve(dtsSrcDir, "__virtual_ambient.d.ts"),
    VIRTUAL_AMBIENT_DTS,
    "utf8",
  );
  const virtualComponentDir = path.resolve(dtsSrcDir, "components");
  mkdirSync(virtualComponentDir, { recursive: true });
  for (const spec of SVELTE_COMPONENT_SPECS) {
    writeFileSync(
      path.resolve(virtualComponentDir, `${spec.name}.d.svelte.ts`),
      createComponentDts(spec),
      "utf8",
    );
  }

  const tsconfigPath = path.join(stageDir, "tsconfig.dts.json");
  const tsconfig = {
    compilerOptions: {
      target: "ESNext",
      module: "ESNext",
      moduleResolution: "bundler",
      lib: ["ESNext", "DOM", "DOM.Iterable"],
      allowImportingTsExtensions: true,
      allowArbitraryExtensions: true,
      verbatimModuleSyntax: true,
      strict: true,
      skipLibCheck: true,
      declaration: true,
      emitDeclarationOnly: true,
      rootDir: "./src-dts",
      outDir: "./dts-out",
    },
    include: ["./src-dts/**/*.ts"],
  };
  writeFileSync(tsconfigPath, JSON.stringify(tsconfig, null, 2), "utf8");

  const proc = Bun.spawnSync(
    ["bun", "--bun", "run", "tsc", "-p", tsconfigPath],
    {
      cwd: rootDir,
      stdout: "pipe",
      stderr: "pipe",
    },
  );

  if (proc.exitCode !== 0) {
    const stdout = new TextDecoder().decode(proc.stdout).trim();
    const stderr = new TextDecoder().decode(proc.stderr).trim();
    throw new Error(
      `型定義 (.d.ts) の生成に失敗しました:\n${[stdout, stderr].filter(Boolean).join("\n")}`,
    );
  }

  const virtualComponentDtsNames = new Set(
    SVELTE_COMPONENT_SPECS.map((spec) => `${spec.name}.d.svelte.d.ts`),
  );

  for (const rel of collectAllFilesRecursive(dtsOutDir)) {
    if (
      rel.startsWith("__virtual_") ||
      virtualComponentDtsNames.has(path.posix.basename(rel))
    ) {
      continue;
    }
    const content = readFileSync(path.resolve(dtsOutDir, rel), "utf8").replace(
      /\r\n/g,
      "\n",
    );
    const rewritten = rewriteRelativeTsExtensions(content);
    const destPath = path.resolve(outDir, rel);
    mkdirSync(path.dirname(destPath), { recursive: true });
    writeFileSync(destPath, rewritten, "utf8");
  }
}

/**
 * `src/` から公開用 `dist/`（純粋 ESM JS・Runes `.svelte.js`・TS 除去済み `.svelte`・`.d.ts`）を生成する
 */
export async function buildToolkitUiExports(
  rootDir: string = path.resolve(import.meta.dir, ".."),
  options: BuildExportsOptions = {},
): Promise<Record<string, string>> {
  const root = path.resolve(rootDir);
  const srcDir = path.resolve(root, "src");
  const shouldWrite = options.write ?? true;
  const shouldFormat = options.format ?? true;

  // tsc 用の一時入力は `node_modules/.cache/` 配下（親の `node_modules` を自然解決）、
  // 出力・`bun fmt` 用のステージング領域は `tmpdir()` 配下（`bun fmt` の `node_modules` 除外を回避）に分離する
  const cacheParent = path.resolve(root, "node_modules", ".cache");
  mkdirSync(cacheParent, { recursive: true });
  const stageDir = mkdtempSync(path.join(cacheParent, "toolkit-ui-dts-"));
  const outDir = mkdtempSync(path.join(tmpdir(), "toolkit-ui-exports-"));

  try {
    const libFiles = collectLibraryFiles(srcDir);
    const tsFiles: string[] = [];

    for (const relPosix of libFiles) {
      const absInput = path.resolve(srcDir, relPosix);
      const source = readFileSync(absInput, "utf8");

      if (relPosix.endsWith(".css")) {
        const outPath = path.resolve(outDir, relPosix);
        mkdirSync(path.dirname(outPath), { recursive: true });
        writeFileSync(outPath, source.replace(/\r\n/g, "\n"), "utf8");
        continue;
      }

      if (relPosix.endsWith(".svelte")) {
        const outPath = path.resolve(outDir, relPosix);
        mkdirSync(path.dirname(outPath), { recursive: true });
        const svelteOutput = stripTsFromSvelteComponent(source, relPosix);
        writeFileSync(outPath, svelteOutput, "utf8");
        continue;
      }

      if (relPosix.endsWith(".ts")) {
        tsFiles.push(relPosix);
        const outRel = relPosix.replace(/\.ts$/, ".js");
        const outPath = path.resolve(outDir, outRel);
        mkdirSync(path.dirname(outPath), { recursive: true });
        const jsOutput = transpileTypeScriptToJs(source, relPosix);

        if (outRel.endsWith(".svelte.js")) {
          // Vite 8 Rolldown (vite-plugin-svelte:optimize-module) と同じ compileModule() で直接検証
          compileModule(jsOutput, {
            filename: outRel,
            generate: "client",
          });
        }

        writeFileSync(outPath, jsOutput, "utf8");
      }
    }

    emitDeclarationFiles(root, srcDir, tsFiles, stageDir, outDir);

    // Svelte コンポーネント型定義と ./svelte 純粋型エントリを出力
    const outComponentsDir = path.resolve(outDir, "components");
    mkdirSync(outComponentsDir, { recursive: true });
    for (const spec of SVELTE_COMPONENT_SPECS) {
      const componentDts = createComponentDts(spec);
      writeFileSync(
        path.resolve(outComponentsDir, `${spec.name}.svelte.d.ts`),
        componentDts,
        "utf8",
      );
      writeFileSync(
        path.resolve(outComponentsDir, `${spec.name}.d.svelte.ts`),
        componentDts,
        "utf8",
      );
    }
    writeFileSync(
      path.resolve(outDir, "svelte.d.ts"),
      SVELTE_ENTRY_DTS,
      "utf8",
    );

    const emittedFiles = collectAllFilesRecursive(outDir);
    if (shouldFormat && emittedFiles.length > 0) {
      const fmtProc = Bun.spawnSync(["bun", "fmt", "--", ...emittedFiles], {
        cwd: outDir,
        stdout: "pipe",
        stderr: "pipe",
      });
      if (fmtProc.exitCode !== 0) {
        const stderr = new TextDecoder().decode(fmtProc.stderr).trim();
        throw new Error(
          `dist/ の bun fmt に失敗しました: ${stderr || `exitCode=${fmtProc.exitCode}`}`,
        );
      }
    }

    const outputs: Record<string, string> = {};
    for (const rel of emittedFiles) {
      outputs[rel] = readFileSync(path.resolve(outDir, rel), "utf8").replace(
        /\r\n/g,
        "\n",
      );
    }

    // 全工程が成功した後にのみ dist/ を差し替える（途中エラーで dist/ が消えない）
    if (shouldWrite) {
      const distDir = path.resolve(root, "dist");
      rmSync(distDir, { recursive: true, force: true });
      cpSync(outDir, distDir, { recursive: true });
    }

    return outputs;
  } finally {
    rmSync(stageDir, { recursive: true, force: true });
    rmSync(outDir, { recursive: true, force: true });
  }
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
