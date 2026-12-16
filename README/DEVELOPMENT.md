# 開発者向けガイド（Development Guide）

## 1. ディレクトリ構成

```text
toolkit-ui/
├── index.html                   # 単体 UI 検証プレイグラウンド用エントリ
├── scripts/
│   └── buildExports.ts          # 公開用 ESM・Svelte・型定義 (dist/) ビルダー
├── dist/                        # Git 追跡対象の公開パッケージ成果物（build:exports で同期）
├── src/
│   ├── index.ts                 # ルート公開窓口（TS API・コア・型）
│   ├── titlebar.ts              # ./titlebar サブパス窓口
│   ├── svelte.ts                # ./svelte サブパス窓口
│   ├── mountTitlebar.ts         # Svelte mount/unmount を包んだ TS マウント API
│   ├── main.ts                  # ローカル検証プレイグラウンド起動（exports 対象外）
│   ├── App.svelte               # ローカル検証プレイグラウンド画面
│   ├── app.css                  # プレイグラウンド最小スタイル
│   ├── app.d.ts                 # BeerCSS / WCO Navigator 型定義
│   ├── core/                    # Svelte 非依存の純粋 TS ロジック
│   ├── states/                  # Svelte 5 Runes 状態クラス（*.svelte.ts）
│   └── components/              # 汎用 UI コンポーネント（BeerCSS v5）
└── tests/                       # Bun 単体テスト（bun:test）
```

## 2. 開発・検証コマンド

```bash
bun install               # 依存関係のインストール
bun update                # 依存パッケージの更新
bun run dev               # ローカル検証プレイグラウンド起動
bun run build:exports     # 公開用 dist/ を再生成
bun run check             # dist 再生成 + svelte-check + bun check + bun fmt
bun run check:ci          # CI 同等検証（差分なし確認）
bun test                  # 単体テスト実行（dist/ 同期検証含む）
bun run build             # プレイグラウンド本番ビルド検証
```

## 3. 開発・リリース運用

1. 日常の開発・修正は `develop` ブランチで行い、`bun run check`・`bun run check:ci`・`bun test`・`bun run build`（UI 変更時は実ブラウザ検証含む）を通過させて `origin/develop` へ push します。
2. 実機確認および追加修正の完了後、開発者（司令）の判断でバージョン更新・`develop` → `prime` の Pull Request を発行します。

```bash
bun run changelog
bun run release pre --no-push     # プレリリース更新
bun run release patch --no-push   # 安定版パッチ更新
```

`prime` ブランチへのマージ時、統合ワークフロー（`.github/workflows/ci.yml`）が検証通過後に `ci-release --npm` を実行します。未タグのプレリリース版は注釈付きタグ作成・GitHub Pre-release 公開のみを行い（npm 公開は強制遮断）、未タグの安定版は注釈付きタグ作成・正式版 GitHub Release 公開・npm Trusted Publishing による公開まで自動完走します。
