# AGENTS.md — ANKRED Toolkit UI (`@ankred/toolkit-ui`)

## 1. 共通規約の参照（作業開始前に必読）

本リポジトリでは、ワークスペース先頭の共通フォルダ `ankred-handler-one`（ローカル並列配置時のみ参照）の以下ルールを適用する。
※個別ルールと競合する場合は、本ファイルおよび本リポジトリ内の仕様書を優先する。

- 行動・運用ルール: `../ankred-handler-one/COMMON_AGENTS.md`（ローカル並列配置時のみ参照）
- 共通コーディング規約: `../ankred-handler-one/standards/common.md`（ローカル並列配置時のみ参照）
- 適用スタック規約:
  - `../ankred-handler-one/standards/stack-svelte-ts.md`（ローカル並列配置時のみ参照）
  - `../ankred-handler-one/standards/stack-bun-lib.md`（ローカル並列配置時のみ参照）

※単体リポジトリのみを開いており `../ankred-handler-one/` が存在しない場合は、本ファイルと [`README/CODING_STANDARDS.md`](./README/CODING_STANDARDS.md)・[`README/DEVELOPMENT.md`](./README/DEVELOPMENT.md) に従って作業すること。

## 2. プロジェクト概要・固有ドキュメント

**ANKRED Toolkit UI (`@ankred/toolkit-ui`)** は、Tauri デスクトップアプリ・PWA（Window Controls Overlay）・通常ブラウザの全環境で共通利用できる BeerCSS v5 + Svelte 5 / TypeScript UI 基盤ライブラリ（Public / デュアルライセンス `MPL-2.0 OR GPL-3.0-only`）。

- 利用ガイド・API 概要: [`README.md`](./README.md)
- 開発者向けガイド（検証・リリース手順）: [`README/DEVELOPMENT.md`](./README/DEVELOPMENT.md)
- 固有コーディング規約: [`README/CODING_STANDARDS.md`](./README/CODING_STANDARDS.md)
- 更新履歴: [`README/CHANGELOG.md`](./README/CHANGELOG.md)

## 3. 進行・ブランチ運用ルール

- **`develop` 統合デバッグ ＋ 完成後 `develop` → `prime` PR（`prime` 直コミット／直 push 禁止）**: 機能追加・バグ修正・セキュリティ修正・規約更新を問わず、`prime` へ直接コミット／push しない。日常の開発・修正は `develop` ブランチへ集約し、全検証ゲート通過後に `origin/develop` へ push する。実機デバッグおよび追加修正が完了した段階で `develop` → `prime` の Pull Request を発行する。バージョンバンプ・`ank-release` 実行・タグ作成は開発者（司令）が実施し、エージェントは自動実行しない。
- **Bun ランタイム固定 (`bun --bun`)**: フロントエンド・検証スクリプトには `bun --bun vite` / `bun --bun svelte-check` を標準使用する。
- **外部 Linter / Formatter 禁止**: ESLint / Prettier / Biome 等を導入せず、Bun 内蔵（`bun check` / `bun fmt` / `bun test`）と `svelte-check` のみを使用する。

## 4. リポジトリ固有の境界制約

- **特定アプリ／戦区情報の混入厳禁**: 本リポジトリのソース・テスト・プレイグラウンド・ドキュメントには、特定の利用側アプリ名・専用アイコン・ドメイン用語・固有ロジックを一切ハードコードしてはならない。すべて汎用設定・コールバック・スロットで外部注入する。
- **Tauri 依存の完全隔離**: `@tauri-apps/api/*` のインポートは `src/core/tauriWindow.ts`（サブパス `@ankred/toolkit-ui/tauri`）のみに閉じ込める。ルート `.`・`./titlebar`・`./svelte`・`./theme`・`./types` から `@tauri-apps/api` を静的参照してはならず、PWA / Web 単体アプリが `@tauri-apps/api` 未導入でもエラーゼロでビルドできる状態を維持する。
- **素の BeerCSS v5 標準構成**: Material 3 トークンおよび BeerCSS 標準要素（`<header>`, `<menu>`, `.chip`, `button.transparent`, Material Symbols `<i>`）を優先し、ハードコード配色や独自装飾 CSS を追加しない。
- **デュアルライセンス維持**: `MPL-2.0 OR GPL-3.0-only` の整合を損なう強コピーレフト専用コードや `UNLICENSED` コードを持ち込まない。

## 5. コミット規約

コミットメッセージの先頭には `Add:` / `Change:` / `Fix:` / `Remove:` / `Dev:` の 5 種のみを使用する。前 4 種の 1 行目には関数名・ファイル名・技術専門用語を書かず、使う人から見た変化を平易な日本語で記述する。

## 6. 検証ゲート（完了報告前に必須実行）

コードを変更したら、完了報告前に以下がエラー・警告ゼロで通過することを確認する：

- 型・Svelte・フォーマットチェック: `bun run check:ci`（ローカル整形付きは `bun run check`）
- ユニットテスト: `bun test`
- プレイグラウンドビルド検証: `bun run build`
- UI 変更時は `chrome-devtools` MCP による実ブラウザ描画・レイアウト・コンソールエラー 0 件確認
