//! ANKRED 共通デスクトップシェル・Tauri v2 自動更新補助クレート (`toolkit-ui`)。
//!
//! フロントエンド側の `@ankred/toolkit-ui`（TypeScript / Svelte 5）と対になり、
//! 公開 Tauri v2 デスクトップアプリで共通利用する自動更新エンドポイント検証・
//! 期待バージョン照合・二重実行防止ロック・進捗スロットリング・minisign 公開鍵選択・
//! Windows NSIS パッシブ更新引数判定を提供する。

pub mod updater;
