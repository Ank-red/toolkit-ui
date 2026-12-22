# ARCHITECTURE — toolkit-ui

> 本ドキュメントは `ank-architecture` により自動生成されます。手動追記は `<!-- manual:start -->` 〜 `<!-- manual:end -->` 内に記載してください。

## 1. 戦区サマリー & レイヤー別モジュール一覧

- 解析対象モジュール数: **19**
- 総行数: **2,681** 行
- 800 行超ファイル数: **0**
- doc 未記載の公開要素数: **0**

| レイヤー          | ファイル                                   | 行数 | 要約                                                                                |
| :---------------- | :----------------------------------------- | ---: | :---------------------------------------------------------------------------------- |
| `dist-playground` | `dist-playground/assets/index-DJ0U2p1B.js` |    5 | —                                                                                   |
| `scripts`         | `scripts/buildExports.ts`                  |  553 | node_modules/@ankred/toolkit-ui 配下が Vite 6/7/8 (Rolldown Dependency Optimizer)・ |
| `src`             | `src/app.d.ts`                             |   41 | —                                                                                   |
| `src/core`        | `src/core/changelogGroup.ts`               |  238 | 更新履歴テキストを接頭辞別（追加・変更・修正・削除）にグルーピングする純粋ヘルパー  |
| `src/core`        | `src/core/runtimeEnv.ts`                   |  120 | Tauri / PWA（Window Controls Overlay）/ OS プラットフォームの実行環境判定ヘルパー   |
| `src/core`        | `src/core/settingsDialog.ts`               |   57 | 共通設定ダイアログおよびソフトウェア情報パネルの純粋補助ロジック                    |
| `src/core`        | `src/core/tauriWindow.ts`                  |   87 | Tauri v2 ウィンドウ制御（最小化・最大化・閉じる・ドラッグ）の安全アダプタ           |
| `src/core`        | `src/core/themeControl.ts`                 |  252 | カラーモード（light / dark / auto）の保存・OS 追従・BeerCSS クラス適用コントローラ  |
| `src/core`        | `src/core/titlebarLayout.ts`               |  191 | カスタムタイトルバーの配置位置・キャプションボタン可視性の純粋レイアウト計算        |
| `src/core`        | `src/core/titlebarMenu.ts`                 |  205 | タイトルバーのドロップダウンメニュー開閉・キーボード移動・項目解決ロジック          |
| `src/core`        | `src/core/types.ts`                        |  274 | —                                                                                   |
| `src`             | `src/index.ts`                             |   79 | —                                                                                   |
| `src`             | `src/main.ts`                              |   10 | —                                                                                   |
| `src`             | `src/mountTitlebar.ts`                     |   63 | —                                                                                   |
| `src/states`      | `src/states/titlebarMountState.svelte.ts`  |   15 | mountTitlebar 用リアクティブマウントオプションの保持状態（Svelte 5 Runes）          |
| `src/states`      | `src/states/titlebarState.svelte.ts`       |  341 | カスタムタイトルバーのリアクティブ状態管理（Svelte 5 Runes）                        |
| `src`             | `src/svelte.ts`                            |  100 | —                                                                                   |
| `src`             | `src/titlebar.ts`                          |   39 | —                                                                                   |
| `root`            | `vite.config.ts`                           |   11 | —                                                                                   |

## 2. モジュール依存関係図

ローカル import 解析に基づくモジュール依存グラフです。

```mermaid
flowchart LR
  n_dist_playground_assets_index_DJ0U2p1B_js["dist-playground/assets/index-DJ0U2p1B.js"]
  n_scripts_buildExports_ts["scripts/buildExports.ts"]
  n_src_app_d_ts["src/app.d.ts"]
  n_src_core_changelogGroup_ts["src/core/changelogGroup.ts"]
  n_src_core_runtimeEnv_ts["src/core/runtimeEnv.ts"]
  n_src_core_settingsDialog_ts["src/core/settingsDialog.ts"]
  n_src_core_tauriWindow_ts["src/core/tauriWindow.ts"]
  n_src_core_themeControl_ts["src/core/themeControl.ts"]
  n_src_core_titlebarLayout_ts["src/core/titlebarLayout.ts"]
  n_src_core_titlebarMenu_ts["src/core/titlebarMenu.ts"]
  n_src_core_types_ts["src/core/types.ts"]
  n_src_index_ts["src/index.ts"]
  n_src_main_ts["src/main.ts"]
  n_src_mountTitlebar_ts["src/mountTitlebar.ts"]
  n_src_states_titlebarMountState_svelte_ts["src/states/titlebarMountState.svelte.ts"]
  n_src_states_titlebarState_svelte_ts["src/states/titlebarState.svelte.ts"]
  n_src_svelte_ts["src/svelte.ts"]
  n_src_titlebar_ts["src/titlebar.ts"]
  n_vite_config_ts["vite.config.ts"]
  n_src_core_changelogGroup_ts --> n_src_core_types_ts
  n_src_core_runtimeEnv_ts --> n_src_core_types_ts
  n_src_core_settingsDialog_ts --> n_src_core_types_ts
  n_src_core_tauriWindow_ts --> n_src_core_runtimeEnv_ts
  n_src_core_tauriWindow_ts --> n_src_core_types_ts
  n_src_core_themeControl_ts --> n_src_core_types_ts
  n_src_core_titlebarLayout_ts --> n_src_core_types_ts
  n_src_core_titlebarMenu_ts --> n_src_core_types_ts
  n_src_core_types_ts --> n_src_core_changelogGroup_ts
  n_src_index_ts --> n_src_core_changelogGroup_ts
  n_src_index_ts --> n_src_core_runtimeEnv_ts
  n_src_index_ts --> n_src_core_settingsDialog_ts
  n_src_index_ts --> n_src_core_themeControl_ts
  n_src_index_ts --> n_src_core_titlebarLayout_ts
  n_src_index_ts --> n_src_core_types_ts
  n_src_index_ts --> n_src_mountTitlebar_ts
  n_src_mountTitlebar_ts --> n_src_core_types_ts
  n_src_mountTitlebar_ts --> n_src_states_titlebarMountState_svelte_ts
  n_src_states_titlebarMountState_svelte_ts --> n_src_core_types_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_runtimeEnv_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_themeControl_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_titlebarMenu_ts
  n_src_states_titlebarState_svelte_ts --> n_src_core_types_ts
  n_src_svelte_ts --> n_src_core_types_ts
  n_src_svelte_ts --> n_src_states_titlebarState_svelte_ts
  n_src_titlebar_ts --> n_src_core_runtimeEnv_ts
  n_src_titlebar_ts --> n_src_core_titlebarLayout_ts
  n_src_titlebar_ts --> n_src_core_types_ts
  n_src_titlebar_ts --> n_src_mountTitlebar_ts
```

## 3. 公開型・Discriminated Union・Rust 型カタログ

| 種別                  | 型名                        | ファイル                             | 説明                                                                 |
| :-------------------- | :-------------------------- | :----------------------------------- | :------------------------------------------------------------------- |
| `interface`           | `BuildExportsOptions`       | `scripts/buildExports.ts`            | buildToolkitUiExports のオプション                                   |
| `interface`           | `BarTitleProps`             | `scripts/buildExports.ts`            | BarTitleProps の単一ソース型定義本体                                 |
| `interface`           | `SettingsDialogProps`       | `scripts/buildExports.ts`            | SettingsDialogProps の単一ソース型定義本体                           |
| `interface`           | `SettingsAboutPanelProps`   | `scripts/buildExports.ts`            | SettingsAboutPanelProps の単一ソース型定義本体                       |
| `type`                | `ChangelogCategory`         | `src/core/changelogGroup.ts`         | 変更履歴コミットの標準カテゴリ種別                                   |
| `interface`           | `ChangelogCategoryMeta`     | `src/core/changelogGroup.ts`         | カテゴリ表示用のメタ情報                                             |
| `interface`           | `ChangelogCommitInput`      | `src/core/changelogGroup.ts`         | グルーピング対象となる最小コミット入力構造                           |
| `interface`           | `ParsedChangelogEntry`      | `src/core/changelogGroup.ts`         | カテゴリ分類済みの変更履歴エントリ                                   |
| `interface`           | `ChangelogGroup`            | `src/core/changelogGroup.ts`         | カテゴリ別にまとめられた変更履歴グループ                             |
| `interface`           | `GroupChangelogOptions`     | `src/core/changelogGroup.ts`         | groupChangelogCommits() の動作オプション                             |
| `interface`           | `WcoLikeNavigator`          | `src/core/runtimeEnv.ts`             | Window Controls Overlay を持つ Navigator の最小構造                  |
| `interface`           | `RuntimeLikeWindow`         | `src/core/runtimeEnv.ts`             | 環境判定で使用する Window の最小構造                                 |
| `interface`           | `ThemeControllerOptions`    | `src/core/themeControl.ts`           | ThemeController の設定オプション                                     |
| `interface`           | `MenuDomElements`           | `src/core/titlebarMenu.ts`           | 指定メニューに関連付くトリガーボタンと有効な項目ボタン群             |
| `discriminated-union` | `MenuTriggerKeyAction`      | `src/core/titlebarMenu.ts`           | メニュートリガー上のキーボード操作種別                               |
| `discriminated-union` | `DropdownKeyAction`         | `src/core/titlebarMenu.ts`           | ドロップダウン上のキーボード操作種別                                 |
| `type`                | `ThemeMode`                 | `src/core/types.ts`                  | アプリ全体のカラーテーマ指定モード                                   |
| `type`                | `ResolvedColorMode`         | `src/core/types.ts`                  | システム設定を解決した後の実効カラーモード                           |
| `type`                | `RuntimePlatform`           | `src/core/types.ts`                  | 実行時プラットフォーム種別                                           |
| `type`                | `TitlebarVisibility`        | `src/core/types.ts`                  | タイトルバーの表示条件モード                                         |
| `type`                | `TitlebarPosition`          | `src/core/types.ts`                  | タイトルバーの配置モード                                             |
| `type`                | `TitlebarAlign`             | `src/core/types.ts`                  | タイトル文字列の配置位置                                             |
| `type`                | `TitlebarTone`              | `src/core/types.ts`                  | バッジおよびアクションのトーン種別（BeerCSS 標準色トークンへ対応）   |
| `type`                | `CaptionControlsVisibility` | `src/core/types.ts`                  | キャプション 3 ボタン（最小化・最大化・閉じる）の表示制御            |
| `interface`           | `TitlebarMenuSeparator`     | `src/core/types.ts`                  | タイトルバー内ドロップダウンメニューの区切り線                       |
| `interface`           | `TitlebarMenuItem`          | `src/core/types.ts`                  | タイトルバー内ドロップダウンメニューの選択項目                       |
| `type`                | `TitlebarMenuEntry`         | `src/core/types.ts`                  | タイトルバー内ドロップダウンメニュー要素（項目または区切り線）       |
| `interface`           | `TitlebarMenu`              | `src/core/types.ts`                  | タイトルバー左側のドロップダウンメニュー定義                         |
| `interface`           | `TitlebarBadge`             | `src/core/types.ts`                  | タイトル付近に表示する汎用ステータスバッジ定義                       |
| `interface`           | `TitlebarAction`            | `src/core/types.ts`                  | タイトルバー右側に配置する汎用アクションボタン定義                   |
| `interface`           | `TitlebarWindowAdapter`     | `src/core/types.ts`                  | デスクトップランタイム（Tauri 等）向けのウィンドウ操作アダプタ境界   |
| `interface`           | `TitlebarOptions`           | `src/core/types.ts`                  | 汎用アプリタイトルバーの設定オプション                               |
| `interface`           | `MountTitlebarOptions`      | `src/core/types.ts`                  | mountTitlebar() のマウントオプション                                 |
| `interface`           | `MountedTitlebar`           | `src/core/types.ts`                  | mountTitlebar() が返す制御ハンドル                                   |
| `type`                | `SettingsMobileView`        | `src/core/types.ts`                  | 設定ダイアログの狭幅（モバイル）表示時の遷移ステップ                 |
| `interface`           | `SettingsCategoryItem`      | `src/core/types.ts`                  | 共通設定ダイアログのカテゴリ項目定義                                 |
| `interface`           | `SettingsLicenseItem`       | `src/core/types.ts`                  | ソフトウェア情報パネルに表示するサードパーティ等のライセンス表記項目 |
| `interface`           | `SettingsChangelogRelease`  | `src/core/types.ts`                  | ソフトウェア情報パネルに表示するバージョン別の変更履歴データ         |
| `interface`           | `TitlebarStateOptions`      | `src/states/titlebarState.svelte.ts` | TitlebarState の初期化オプション                                     |
| `interface`           | `TitlebarMountOptions`      | `src/states/titlebarState.svelte.ts` | TitlebarState.mount() のオプション                                   |
| `interface`           | `BarTitleProps`             | `src/svelte.ts`                      | BarTitle コンポーネントが受け取る Props                              |
| `interface`           | `SettingsDialogProps`       | `src/svelte.ts`                      | SettingsDialog コンポーネントが受け取る Props                        |
| `interface`           | `SettingsAboutPanelProps`   | `src/svelte.ts`                      | SettingsAboutPanel コンポーネントが受け取る Props                    |

## 4. 公開関数・Tauri コマンド仕様一覧

| 種別       | シグネチャ                                                                                                                                                                                                            | ファイル                                  | 説明                                                                                             |
| :--------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `function` | `export async function buildToolkitUiExports( rootDir: string = path.resolve(import.meta.dir, ".."), options: BuildExportsOptions =`                                                                                  | `scripts/buildExports.ts`                 | src/ から公開用 dist/（純粋 ESM JS・Runes .svelte.js・TS 除去済み .svelte・.d.ts）を生成する     |
| `function` | `export function classifyChangelogCommit(message: string): ChangelogCategory`                                                                                                                                         | `src/core/changelogGroup.ts`              | コミットメッセージ先頭プレフィックスからカテゴリを判定する                                       |
| `function` | `export function stripChangelogPrefix(message: string): string`                                                                                                                                                       | `src/core/changelogGroup.ts`              | コミットメッセージ先頭の Add: 等のカテゴリプレフィックスを除去して要約文を返す                   |
| `function` | `export function parseChangelogEntry<T extends ChangelogCommitInput>( commit: T, ): ParsedChangelogEntry<T>`                                                                                                          | `src/core/changelogGroup.ts`              | 単一コミットをカテゴリと要約文付きのエントリへ変換する                                           |
| `function` | `export function groupChangelogCommits<T extends ChangelogCommitInput>( commits: readonly T[], options: GroupChangelogOptions =`                                                                                      | `src/core/changelogGroup.ts`              | コミット一覧をカテゴリ別に分類・グルーピングして返す（空グループは除外）                         |
| `function` | `export function isTauriRuntime( win: RuntimeLikeWindow \| undefined = typeof window !== "undefined" ? (window as unknown as RuntimeLikeWindow) : undefined, ): boolean`                                              | `src/core/runtimeEnv.ts`                  | 現在の実行環境が Tauri デスクトップランタイムかどうかを判定する                                  |
| `function` | `export function isWindowControlsOverlayActive( nav: WcoLikeNavigator \| undefined = typeof navigator !== "undefined" ? (navigator as unknown as WcoLikeNavigator) : undefined, ): boolean`                           | `src/core/runtimeEnv.ts`                  | PWA の Window Controls Overlay（WCO）が現在有効表示中かどうかを判定する                          |
| `function` | `export function isStandaloneDisplayMode( win: RuntimeLikeWindow \| undefined = typeof window !== "undefined" ? (window as unknown as RuntimeLikeWindow) : undefined, ): boolean`                                     | `src/core/runtimeEnv.ts`                  | PWA のスタンドアロンまたは WCO 表示モードで動作しているかどうかを判定する                        |
| `function` | `export function detectRuntimePlatform( win: RuntimeLikeWindow \| undefined = typeof window !== "undefined" ? (window as unknown as RuntimeLikeWindow) : undefined, ): RuntimePlatform`                               | `src/core/runtimeEnv.ts`                  | 現在の実行プラットフォーム種別を判定する                                                         |
| `function` | `export function observeWindowControlsOverlay( onChange: (visible: boolean) => void, nav: WcoLikeNavigator \| undefined = typeof navigator !== "undefined" ? (navigator as unknown as WcoLikeNavigator) : undefined,` | `src/core/runtimeEnv.ts`                  | Window Controls Overlay の表示切替・領域変更（geometrychange）を監視する                         |
| `function` | `export function resolveActiveSettingsCategory( categories: readonly SettingsCategoryItem[], activeCategoryId?: string, ): SettingsCategoryItem \| null`                                                              | `src/core/settingsDialog.ts`              | 指定されたカテゴリ ID から実際に表示する有効カテゴリを解決する                                   |
| `function` | `export function sanitizeExternalUrl(url?: string): string \| undefined`                                                                                                                                              | `src/core/settingsDialog.ts`              | 外部リンク URL が安全なスキーム（https: / http: / mailto:）であるか検証し、安全な場合のみ返す    |
| `function` | `export function createTauriWindowAdapter(): TitlebarWindowAdapter`                                                                                                                                                   | `src/core/tauriWindow.ts`                 | Tauri v2 の現在ウィンドウを操作する TitlebarWindowAdapter を生成する                             |
| `function` | `export function isValidThemeMode(value: unknown): value is ThemeMode`                                                                                                                                                | `src/core/themeControl.ts`                | 指定モードが有効な ThemeMode かどうかを検証する                                                  |
| `function` | `export function normalizeThemeMode( raw: unknown, fallback: ThemeMode = "system", ): ThemeMode`                                                                                                                      | `src/core/themeControl.ts`                | 永続化値や旧形式のテーマ指定（旧 "auto" 等）を安全な ThemeMode へ正規化する                      |
| `function` | `export function resolveColorMode( mode: ThemeMode, systemPrefersDark: boolean, ): ResolvedColorMode`                                                                                                                 | `src/core/themeControl.ts`                | ThemeMode とシステム設定から実効カラーモードを解決する                                           |
| `function` | `export function getNextThemeMode( current: ThemeMode, allowSystem: boolean = true, ): ThemeMode`                                                                                                                     | `src/core/themeControl.ts`                | 次のテーマモードへ進める（2 値トグルまたは 3 値サイクル）                                        |
| `function` | `export function getThemeModeIcon(mode: ThemeMode): string`                                                                                                                                                           | `src/core/themeControl.ts`                | テーマモードに対応する Material Symbols アイコン名を返す                                         |
| `function` | `export function getThemeModeLabel(mode: ThemeMode): string`                                                                                                                                                          | `src/core/themeControl.ts`                | テーマモードに対応する日本語ラベルを返す                                                         |
| `function` | `export function applyBeerCssColorMode(resolved: ResolvedColorMode): void`                                                                                                                                            | `src/core/themeControl.ts`                | BeerCSS v5 のカラーモード（light / dark）をドキュメントへ反映する                                |
| `function` | `export function applyBeerCssThemeColor(hexColor: string): void`                                                                                                                                                      | `src/core/themeControl.ts`                | BeerCSS v5 のアクセントカラーを反映する                                                          |
| `function` | `export function shouldRenderTitlebar(params:`                                                                                                                                                                        | `src/core/titlebarLayout.ts`              | 現在の実行環境と表示モード設定からタイトルバーを描画すべきか判定する                             |
| `function` | `export function shouldShowCaptionButtons(params:`                                                                                                                                                                    | `src/core/titlebarLayout.ts`              | ウィンドウ制御 3 ボタン（最小化・最大化/復元・閉じる）を表示すべきか判定する                     |
| `function` | `export function computeTitlebarCssHeight(params:`                                                                                                                                                                    | `src/core/titlebarLayout.ts`              | :root へ設定する --ank-titlebar-height の CSS 値文字列を算出する                                 |
| `function` | `export function formatVersionLabel(version?: string): string`                                                                                                                                                        | `src/core/titlebarLayout.ts`              | バージョン表記を "vX.Y.Z" 形式へ正規化する（空文字列の場合は空文字のまま返す）                   |
| `function` | `export function resolveToneChipClass(tone: TitlebarTone = "neutral"): string`                                                                                                                                        | `src/core/titlebarLayout.ts`              | トーン種別を BeerCSS v5 標準クラス文字列へ変換する                                               |
| `function` | `export function isValidCssVarName(name?: string): name is string`                                                                                                                                                    | `src/core/titlebarLayout.ts`              | CSS 変数名が安全なカスタムプロパティ形式（--*）かどうかを検証する                                |
| `function` | `export function isFlowTitlebarPosition(position: TitlebarPosition): boolean`                                                                                                                                         | `src/core/titlebarLayout.ts`              | タイトルバーの配置モードが通常ドキュメントフロー配置（"static" または "flow"）かどうかを判定する |
| `function` | `export function applyTitlebarRootCssVars(params:`                                                                                                                                                                    | `src/core/titlebarLayout.ts`              | ドキュメントルートへタイトルバー関連の CSS カスタムプロパティを同期する                          |
| `function` | `export function resetTitlebarRootCssVars(params:`                                                                                                                                                                    | `src/core/titlebarLayout.ts`              | アンマウント時にタイトルバー関連の CSS カスタムプロパティを初期状態へ戻す                        |
| `function` | `export function isMenuSeparator( entry: TitlebarMenuEntry, ): entry is TitlebarMenuSeparator`                                                                                                                        | `src/core/titlebarMenu.ts`                | メニュー要素が区切り線かどうかを判定する型ガード                                                 |
| `function` | `export function isInsideMenuRoot(target: EventTarget \| null): boolean`                                                                                                                                              | `src/core/titlebarMenu.ts`                | イベントターゲットがタイトルバーメニュー領域内かどうかを判定する                                 |
| `function` | `export function findMenuTrigger(menuId: string): HTMLButtonElement \| null`                                                                                                                                          | `src/core/titlebarMenu.ts`                | 指定 ID のメニュートリガーボタンを DOM から検索する                                              |
| `function` | `export function findMenuElements(menuId: string): MenuDomElements`                                                                                                                                                   | `src/core/titlebarMenu.ts`                | 指定 ID のメニュートリガーボタンと有効なドロップダウン項目一覧を取得する                         |
| `function` | `export function resolveAdjacentMenuId( menus: readonly TitlebarMenu[], currentMenuId: string, delta: -1 \| 1, ): string \| null`                                                                                     | `src/core/titlebarMenu.ts`                | 有効なメニューの中から前後へ循環移動した次のメニュー ID を返す                                   |
| `function` | `export function resolveDropdownFocusIndex( key: string, activeIndex: number, itemCount: number, ): number \| null`                                                                                                   | `src/core/titlebarMenu.ts`                | ドロップダウン内キーボード操作に対応する次のフォーカス位置を計算する                             |
| `function` | `export function resolveMenuTriggerKeyAction( key: string, ): MenuTriggerKeyAction \| null`                                                                                                                           | `src/core/titlebarMenu.ts`                | メニュートリガーの keydown イベントから実行すべき操作を解決する                                  |
| `function` | `export function resolveDropdownKeyAction( key: string, activeIndex: number, itemCount: number, ): DropdownKeyAction \| null`                                                                                         | `src/core/titlebarMenu.ts`                | ドロップダウン内の keydown イベントから実行すべき操作を解決する                                  |
| `function` | `export function mountTitlebar(options: MountTitlebarOptions): MountedTitlebar`                                                                                                                                       | `src/mountTitlebar.ts`                    | シンプルな TypeScript 関数 1 呼び出しで汎用アプリタイトルバーをマウントする                      |
| `function` | `export function createTitlebarPropsBox( initial: TitlebarOptions, ): TitlebarOptions`                                                                                                                                | `src/states/titlebarMountState.svelte.ts` | mountTitlebar() で BarTitle コンポーネントへ渡すリアクティブ Props ボックスを生成する            |

## 5. 品質メトリクス

### 800 行超ファイル警告

- なし（全モジュールが 800 行以下です）

### doc 未記載の公開要素

- なし（全公開要素に doc コメントが記載されています）

<!-- manual:start -->
<!-- ここにリポジトリ固有の設計メモや運用図を追記できます（再生成時に保持されます） -->
<!-- manual:end -->
