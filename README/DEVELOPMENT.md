# 開発者向けガイド（Development Guide）

## 1. ディレクトリ構成

```text
toolkit-ui/
├── index.ts                     # ルート公開窓口（TS API・コア・型）
├── index.html                   # 単体 UI 検証プレイグラウンド用エントリ
├── src/
│   ├── titlebar.ts              # ./titlebar サブパス窓口
│   ├── svelte.ts                # ./svelte サブパス窓口
│   ├── main.ts                  # ローカル検証プレイグラウンド起動（exports 対象外）
│   ├── App.svelte               # ローカル検証プレイグラウンド画面
│   ├── app.css                  # プレイグラウンド最小スタイル
│   ├── app.d.ts                 # BeerCSS / WCO Navigator 型定義
│   ├── core/                    # Svelte 非依存の純粋 TS ロジック
│   ├── states/                  # Svelte 5 Runes 状態クラス（*.svelte.ts）
│   ├── components/              # 汎用 UI コンポーネント（BeerCSS v5）
│   └── views/                   # 将来の共通画面コンポーネント配置先
└── tests/                       # Bun 単体テスト（bun:test）
```

## 2. 開発・検証コマンド

```bash
bun install
bun run dev       # ローカル検証プレイグラウンド起動
bun run check     # svelte-check + bun check + bun fmt
bun run check:ci  # CI 同等検証（差分なし確認）
bun test          # 単体テスト実行
bun run build     # プレイグラウンド本番ビルド検証
```

## 3. リリース・バージョン更新

`@ankred/toolkit-dev` の標準 CLI を使用します。

```bash
bun run changelog
bun run release:pre --no-push
```

`prime` ブランチへのマージ時、`.github/workflows/release.yml` が未タグの `-pre.*` バージョンを自動検知し、検証通過後に注釈付きタグおよび GitHub Pre-release を公開します。
