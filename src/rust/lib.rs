//! ANKRED 共通デスクトップシェル・Tauri v2 自動更新補助クレート (`toolkit-ui`)。
//!
//! **非推奨（Deprecated）**: 本パッケージは非推奨となりました。フロントエンド UI 基盤には
//! 後継の `aquarim` (<https://github.com/Ank-red/aquarim>) を使用してください。
//!
//! フロントエンド側の `@ankred/toolkit-ui`（TypeScript / Svelte 5）と対になり、
//! 公開 Tauri v2 デスクトップアプリで共通利用する自動更新エンドポイント検証・
//! 期待バージョン照合・二重実行防止ロック・進捗スロットリング・minisign 公開鍵選択・
//! Windows NSIS パッシブ更新引数判定を提供する。

#![deprecated(
    since = "1.4.0",
    note = "toolkit-ui は非推奨となりました。後継の UI ライブラリ aquarim (https://github.com/Ank-red/aquarim) へ移行してください。"
)]
#![cfg_attr(test, allow(deprecated))]

pub mod updater;
