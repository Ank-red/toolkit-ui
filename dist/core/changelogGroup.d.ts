/**
 * 更新履歴テキストを接頭辞別（追加・変更・修正・削除）にグルーピングする純粋ヘルパー
 */
import type { SettingsChangelogRelease, TitlebarTone } from "./types.js";
/** `__APP_CHANGELOG__`（`releases` 形式）の最小互換入力型 */
export interface RawChangelogRelease {
  /** リリースバージョン表記（例: `"v2.0.6"` または `"開発中 (未リリース)"`） */
  readonly version?: string;
  /** リリース日（YYYY-MM-DD） */
  readonly date?: string;
  /** リリースに含まれるコミット一覧 */
  readonly commits?: ReadonlyArray<
    | string
    | {
        readonly message?: string;
        readonly subject?: string;
      }
  >;
}
/**
 * 変更履歴コミットの標準カテゴリ種別
 */
export type ChangelogCategory =
  "add" | "change" | "fix" | "remove" | "dev" | "other";
/**
 * カテゴリ表示用のメタ情報
 */
export interface ChangelogCategoryMeta {
  /** カテゴリ識別子 */
  readonly category: ChangelogCategory;
  /** 日本語表示ラベル */
  readonly label: string;
  /** Material Symbols アイコン名 */
  readonly icon: string;
  /** BeerCSS トーン種別 */
  readonly tone: TitlebarTone;
  /** 既定の並び順（小さいほど先頭） */
  readonly order: number;
}
/**
 * グルーピング対象となる最小コミット入力構造
 */
export interface ChangelogCommitInput {
  /** コミットメッセージ先頭行（例: "Add: 検索機能を追加"） */
  readonly message: string;
}
/**
 * カテゴリ分類済みの変更履歴エントリ
 */
export interface ParsedChangelogEntry<T extends ChangelogCommitInput> {
  /** 元のコミット情報 */
  readonly commit: T;
  /** 判定されたカテゴリ */
  readonly category: ChangelogCategory;
  /** 先頭プレフィックスを除去した表示用要約テキスト */
  readonly summary: string;
}
/**
 * カテゴリ別にまとめられた変更履歴グループ
 */
export interface ChangelogGroup<T extends ChangelogCommitInput> {
  /** グループカテゴリ */
  readonly category: ChangelogCategory;
  /** グループの表示用メタ情報 */
  readonly meta: ChangelogCategoryMeta;
  /** グループ内のエントリ配列（入力順を保持） */
  readonly entries: readonly ParsedChangelogEntry<T>[];
}
/**
 * `groupChangelogCommits()` の動作オプション
 */
export interface GroupChangelogOptions {
  /** `dev` カテゴリを結果に含めるかどうか（既定: true） */
  readonly includeDev?: boolean;
  /** `other` カテゴリを結果に含めるかどうか（既定: true） */
  readonly includeOther?: boolean;
  /** カテゴリの並び順を上書き指定する配列 */
  readonly categoryOrder?: readonly ChangelogCategory[];
}
/**
 * 標準カテゴリのメタ情報マップ
 */
export declare const CHANGELOG_CATEGORY_META: Readonly<
  Record<ChangelogCategory, ChangelogCategoryMeta>
>;
/**
 * 標準のカテゴリ表示順
 */
export declare const DEFAULT_CHANGELOG_CATEGORY_ORDER: readonly ChangelogCategory[];
/**
 * コミットメッセージ先頭プレフィックスからカテゴリを判定する
 * @param message コミットメッセージ文字列
 */
export declare function classifyChangelogCommit(
  message: string,
): ChangelogCategory;
/**
 * コミットメッセージ先頭の `Add:` 等のカテゴリプレフィックスを除去して要約文を返す
 * @param message コミットメッセージ文字列
 */
export declare function stripChangelogPrefix(message: string): string;
/**
 * 単一コミットをカテゴリと要約文付きのエントリへ変換する
 * @param commit コミット情報
 */
export declare function parseChangelogEntry<T extends ChangelogCommitInput>(
  commit: T,
): ParsedChangelogEntry<T>;
/**
 * コミット一覧をカテゴリ別に分類・グルーピングして返す（空グループは除外）
 * @param commits コミット情報配列
 * @param options フィルタおよび並び順オプション
 */
export declare function groupChangelogCommits<T extends ChangelogCommitInput>(
  commits: readonly T[],
  options?: GroupChangelogOptions,
): ChangelogGroup<T>[];
/**
 * `@ankred/toolkit-dev/vite` が注入した変更履歴リリース配列から内部コミットを除外し、
 * `SettingsAboutPanel` 互換のリリース一覧へ整形する
 */
export declare function buildAboutChangelogReleases(
  rawReleases: readonly RawChangelogRelease[],
): SettingsChangelogRelease[];
