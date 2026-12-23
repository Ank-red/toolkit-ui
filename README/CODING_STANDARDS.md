# コーディング規約（`@ankred/toolkit-ui` 固有）

共通規約（`../ankred-handler-one/standards/common.md`、`../ankred-handler-one/standards/stack-svelte-ts.md`、`../ankred-handler-one/standards/stack-bun-lib.md`、ローカル並列配置時のみ参照）に加え、本リポジトリでは以下を厳守します。

## 1. 利用側アプリ非依存の徹底

- 特定の利用側アプリ名・固有アイコン・固有用語・固有ドメインロジックをソースコード・テスト・プレイグラウンド・ドキュメントに含めない。
- 表示文言・メニュー構成・アクション・状態バッジ・ストレージキーはすべてオプション／Props 経由で注入可能にする。

## 2. サブパス依存の隔離

- `@tauri-apps/api/*` の参照は `src/core/tauriWindow.ts`（`@ankred/toolkit-ui/tauri`）のみに限定する。
- ルート `.`・`./titlebar`・`./svelte`・`./theme`・`./types` は `@tauri-apps/api` に依存させず、Web / PWA アプリ単体でビルド可能に保つ。
- 今後追加する共通 UI（ソフトウェア情報画面 `./info`、レイアウト `./layout` 等）も機能別サブパスへ分割し、不要なコードを利用側へ引き込まない。

## 3. BeerCSS v5 標準準拠

- サーフェス・配色・ダーク／ライト切替・ドロップダウンメニュー（`<menu>`）・チップ（`.chip`）・アイコン（Material Symbols `<i>`）は BeerCSS v5 標準構成に従う。
- ハードコード色や独自装飾 CSS を避け、コンポーネント `<style>` は OS タイトルバー境界（WCO `env(titlebar-area-*)`、`app-region: drag / no-drag`、省略保護 `min-width: 0` 等）の機能上必須な最小調整にとどめる。
- `<button>` の内部に `<menu>` や別の `<button>` を入れ子にせず、兄弟構造で配置する。

## 4. 厳格型チェックと Svelte 5 Runes

- `tsconfig.json` の厳格設定（`strict`, `erasableSyntaxOnly`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`）を維持し、`any` を禁止する。
- 公開関数・クラス・型定義には日本語の JSDoc を付与する。

## 5. ライセンス

- 本リポジトリは **`MPL-2.0`** 単一ライセンスで提供する。`MPL-2.0` と不整合な強コピーレフト専用コードや `UNLICENSED` コードを持ち込まない。
