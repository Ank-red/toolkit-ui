# ANKRED Toolkit UI (`@ankred/toolkit-ui`) — 非推奨 (Deprecated)

> [!WARNING]
> **本ライブラリは非推奨（Deprecated）となりました。**
> 新規プロジェクトおよび既存アプリケーションの UI 基盤には、BeerCSS 依存を撤廃し Material 3 カラートークンと自律構造レイアウト基盤 Tect を統合した後継ライブラリ **[`aquarim`](https://github.com/Ank-red/aquarim)** を使用してください。本リポジトリは既存利用アプリの移行期間中の保守のみを行います。

Tauri v2 デスクトップアプリ、PWA（Window Controls Overlay）、通常ブラウザのすべてで共通利用できる **BeerCSS v5 ベース** の汎用 UI コンポーネント・ユーティリティ基盤です。

- **汎用アプリタイトルバー（`mountTitlebar` / `BarTitle`）**:
  - **Tauri デスクトップ**: ボーダーレスウィンドウのドラッグ移動・ダブルクリック最大化・最大化状態追従・最小化／最大化／閉じるボタン・ドロップダウンメニューバーを単一実装で提供します。
  - **PWA Window Controls Overlay（WCO）**: `navigator.windowControlsOverlay` および `env(titlebar-area-*)` を自動監視し、Windows（右配置）・macOS（左配置）の OS キャプションボタンと重ならない領域へドラッグ可能なアプリタイトルバーを描画します（自前 3 ボタンは二重表示を防ぐため自動で非表示になります）。
  - **通常ブラウザ**: 既定（`visibility: "auto"`）では自動で非表示（高さ `0px`）になり、必要に応じて `visibility: "always"` で常時アプリバーとして利用できます。
  - **フロー配置対応**: `position: "static"` または `"flow"` を指定するとドキュメントフロー上端へフル幅配置でき、共通レイアウトシェルと組み合わせてスクロールバーのタイトルバーめり込みを防げます。
- **共通レイアウト・最スリムスクロールバー（`@ankred/toolkit-ui/styles.css`）**: `.ank-app-shell` / `.ank-app-scroll` によるルートスクロール抑止と、全スクロール領域向けの控えめで細いスクロールバーを提供します。
- **汎用モーダルダイアログ・設定ダイアログ・更新パネル・ドロップダウン（`Dialog` / `SettingsDialog` / `SettingsAboutPanel` / `SettingsUpdatePanel` / `FieldDropdown`）**: ネイティブ `<dialog>` の背景クリック閉じ（`closedby="any"`＋未対応ブラウザ向けフォールバック）とサイズ／狭幅全画面化を備えた汎用 `Dialog` 基盤、PC 広幅では 2 ペイン同時表示・モバイル狭幅（`760px` 未満）ではカテゴリ一覧 ↔ 詳細画面の 1 画面遷移を同一 DOM 構造で実現する `SettingsDialog`、3 チャンネル（安定版・プレリリース版・LTS 版）対応の更新パネル、およびポータル型ドロップダウンを提供します。
- **Tauri v2 自動更新フロントエンド＆Rust ハイブリッド基盤（`@ankred/toolkit-ui` + Rust `toolkit-ui::updater`）**: 世代競合排除・同一メジャー優先／大型更新分離・LTS EOL 検知コントローラと、Rust 側の URL 検証・期待バージョン照合・minisign 公開鍵選択・排他ロック・進捗追跡器を一体で提供します。

---

## インストール

```json
{
  "dependencies": {
    "@ankred/toolkit-ui": "^1.0.0"
  }
}
```

---

## 使い方

### 1. シンプルな TypeScript モジュールとして読み込む（`mountTitlebar`）

`main.ts` などのエントリーポイントから 1 関数でタイトルバーをマウントし、`update()` / `destroy()` で制御できます。

```ts
import "beercss";
import { mountTitlebar } from "@ankred/toolkit-ui/svelte";

const titlebar = mountTitlebar({
  title: "Sample App",
  version: "1.0.0",
  icon: "widgets",
  titleAlign: "left",
  visibility: "auto",
  syncBeerCssTop: true,
  showThemeToggle: true,
});

// 動的な更新
titlebar.update({ subtitle: "編集中のドキュメント" });

// 破棄
titlebar.destroy();
```

### 2. Svelte 5 コンポーネントとして組み込む（`<BarTitle />`）

Svelte 5 アプリでは `@ankred/toolkit-ui/svelte` から `BarTitle` をインポートできます。Tauri デスクトップアプリでは `@ankred/toolkit-ui/tauri` のアダプタを併せて渡します（PWA / Web アプリでは `@tauri-apps/api` 不要です）。

```svelte
<script lang="ts">
  import type { TitlebarMenu } from "@ankred/toolkit-ui";
  import { BarTitle } from "@ankred/toolkit-ui/svelte";
  import { createTauriWindowAdapter } from "@ankred/toolkit-ui/tauri";

  const windowAdapter = createTauriWindowAdapter();
  const menus: readonly TitlebarMenu[] = [
    {
      id: "file",
      label: "ファイル",
      items: [
        { id: "new", label: "新規作成", icon: "note_add", onSelect: () => {} },
        { kind: "separator" },
        {
          id: "exit",
          label: "終了",
          icon: "close",
          onSelect: () => void windowAdapter.close(),
        },
      ],
    },
  ];
</script>

<BarTitle
  title="Desktop App"
  version="1.0.0"
  icon="apps"
  {menus}
  {windowAdapter}
/>
```

### 3. CSS カスタムプロパティ連携

`syncRootCssVars: true`（既定）のとき、`:root` へ以下の CSS 変数を自動同期します。

- `--ank-titlebar-height`: タイトルバーの実効高さ（非表示時は `0px`、PWA WCO 有効時は `env(titlebar-area-height, 2.25rem)`）
- `--ank-safe-top`: `max(env(safe-area-inset-top, 0px), var(--ank-titlebar-height, 0px))`
- `syncBeerCssTop: true` 指定時は BeerCSS 標準の `:root { --top }` へ `var(--ank-safe-top)` を反映し、下段の `<header>` やドロワーの重なりを防ぎます。

### 4. Tauri / PWA 側で必要な設定

- **Tauri v2**:
  - `src-tauri/tauri.conf.json` の対象ウィンドウに `"decorations": false`
  - `src-tauri/capabilities/default.json` に以下の 5 権限を追加：
    - `core:window:allow-minimize`
    - `core:window:allow-toggle-maximize`
    - `core:window:allow-close`
    - `core:window:allow-start-dragging`
    - `core:window:allow-is-maximized`
- **Web PWA**:
  - `index.html` の viewport メタタグに `viewport-fit=cover`
  - Web App Manifest に `"display_override": ["window-controls-overlay", "standalone"]`

---

## サブパス一覧

| サブパス / クレート             | 内容                                                                                                                                                        |
| :------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@ankred/toolkit-ui`            | Svelte 非依存の純粋 TS コア一式（ランタイム判定・テーマ制御・ストレージ・変更履歴分類・自動更新コントローラ・タイトルバー補助・型）                         |
| `@ankred/toolkit-ui/svelte`     | `BarTitle`・`Dialog`・`FieldDropdown`・`SettingsDialog`・`SettingsAboutPanel`・`SettingsUpdatePanel`・`TitlebarState`・`mountTitlebar`・`runViewTransition` |
| `@ankred/toolkit-ui/tauri`      | `createTauriWindowAdapter`（`@tauri-apps/api/window` 依存を隔離）                                                                                           |
| `@ankred/toolkit-ui/vite`       | BeerCSS 未使用アイコンフォント・外部 CDN フォールバック除去 Vite プラグイン                                                                                 |
| `@ankred/toolkit-ui/styles.css` | 共通レイアウトシェル（`.ank-app-shell` / `.ank-app-scroll`）・Z レイヤートークン・最スリムスクロールバー                                                    |
| Rust `toolkit_ui::updater`      | Tauri v2 自動更新 URL 検証・バージョン照合・minisign 鍵選択・進捗追跡・Windows パッシブ引数判定                                                             |

---

## 開発者向けドキュメント

- 開発規約・構成・検証コマンド: [`AGENTS.md`](./AGENTS.md)
- 更新履歴: [`README/CHANGELOG.md`](./README/CHANGELOG.md)

---

## ライセンス

**`MPL-2.0`**（Mozilla Public License Version 2.0）。詳細は [`LICENSE`](./LICENSE) を参照してください。
