# AGENTS.md — ANKRED Toolkit UI (`@ankred/toolkit-ui`)

## 1. 共通規約の参照

作業開始前に以下の共通規約を確認すること（ローカル並列配置時のみ参照。単体配置時は本ファイルに従う）。

- `../ankred-handler-one/README/agents.md`（ローカル並列配置時のみ参照）
- `../ankred-handler-one/README/common.md`（ローカル並列配置時のみ参照）
- `../ankred-handler-one/README/web-svelte.md`（ローカル並列配置時のみ参照）
- `../ankred-handler-one/README/rust-tauri.md`（ローカル並列配置時のみ参照）

## 2. プロジェクト概要・構成

> **非推奨（Deprecated）**: 本パッケージ（`@ankred/toolkit-ui` / Rust `toolkit-ui`）は非推奨となり、後継の汎用 UI ライブラリ [`aquarim`](https://github.com/Ank-red/aquarim) へ移行しました。新規アプリへの導入や新規コンポーネント追加は行わず、既存アプリの移行期間中の保守のみを対象とします。

**ANKRED Toolkit UI (`@ankred/toolkit-ui` / Rust `toolkit-ui`)** は、Tauri v2 デスクトップアプリ・PWA（Window Controls Overlay）・通常ブラウザで共通利用できる BeerCSS v5 + Svelte 5 / TypeScript UI 基盤および Tauri v2 自動更新セキュリティ補助クレートのハイブリッドパッケージ（Public / `MPL-2.0`）。利用者向けガイド・API 概要は [`README.md`](./README.md) を参照。

- `src/index.ts` / `src/svelte.ts`: 公開ルート（純粋 TS コア一式）および Svelte 5 UI 公開窓口
- `src/core/`: Svelte 非依存の純粋 TS ロジックおよび環境境界アダプタ（`tauriWindow.ts` [./tauri], `vitePlugin.ts` [./vite], `themeControl.ts`, `changelogGroup.ts`, `updater.ts`, `storage.ts`, `viewTransition.ts`, `types.ts`, `svelteComponentProps.ts` 等）
- `src/states/`: Svelte 5 Runes 状態クラス（`*.svelte.ts`）
- `src/components/`: 汎用 UI コンポーネント（`BarTitle.svelte`, `Dialog.svelte`, `FieldDropdown.svelte`, `SettingsDialog.svelte`, `SettingsAboutPanel.svelte`, `SettingsUpdatePanel.svelte`）
- `src/rust/`: Tauri v2 バックエンド向け純粋 Rust 自動更新補助クレート（`lib.rs`, `updater.rs`）
- `src/styles.css`: 共通レイアウトシェル（`.ank-app-shell` / `.ank-app-scroll`）・Z レイヤートークン・最スリムスクロールバー
- `playground/`: 単体 UI 検証プレイグラウンド（`index.html`, `main.ts`, `App.svelte`, `app.css`, `env.d.ts`、`exports` 対象外）
- `scripts/buildExports.ts` → `dist/`: 公開用 ESM・Runes `.svelte.js`・TS 除去済み `.svelte`・`.d.ts`（Git 追跡対象）
- `tests/`: Bun 単体テストおよび `dist/` 同期検証

## 3. リポジトリ固有の境界制約

- **特定アプリ・ドメイン情報の混入厳禁**: 特定の利用側アプリ名・専用アイコン・固有用語・固有ドメインロジックをソース・テスト・プレイグラウンド・ドキュメントに埋め込まず、表示文言・メニュー・アクション・状態バッジ・ストレージキーはすべてオプション／Props 経由で注入する。
- **Tauri 依存の完全隔離**: `@tauri-apps/api/*` のインポートは `src/core/tauriWindow.ts`（`@ankred/toolkit-ui/tauri`）のみに閉じ込める。ルート `.`・`./svelte`・`./vite` から静的参照せず、`@tauri-apps/api` 未導入の Web / PWA アプリでもビルドが通る状態を保つ。
- **素の BeerCSS v5 標準構成**: Material 3 トークン・BeerCSS 標準要素（`<header>`, `<menu>`, `.chip`, Material Symbols `<i>`）を優先し、ハードコード配色や独自装飾 CSS を追加しない。`<style>` は WCO 領域・`app-region`・省略保護等の必須最小調整にとどめ、`<button>` 内に `<menu>` や `<button>` を入れ子にしない。
- **公開成果物同期と単一ライセンス**: 公開ソース変更時は `bun run build:exports` で `dist/` を同期してコミットする。`MPL-2.0` と不整合な強コピーレフト専用コードや `UNLICENSED` コードを持ち込まない。

## 4. 検証コマンド

コード変更後は、完了報告前に以下がエラー・警告ゼロで通過することを確認する：

- `dist/` 同期・Svelte・型・未使用コード・フォーマット・Clippy チェック: `bun run check`
- TypeScript ユニットテスト: `bun test`
- Rust ユニットテスト: `cargo test`
- プレイグラウンド本番ビルド検証: `bun run build`
- UI 変更時は `chrome-devtools` MCP による実ブラウザ描画・レイアウト・コンソールエラー 0 件確認
