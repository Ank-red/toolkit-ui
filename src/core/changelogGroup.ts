/**
 * 更新履歴テキストを接頭辞別（追加・変更・修正・削除）にグルーピングする純粋ヘルパー
 */
import type { SettingsChangelogRelease, TitlebarTone } from "./types.ts";

/** `__APP_CHANGELOG__`（`releases` 形式）の最小互換入力型 */
export interface RawChangelogRelease {
  /** リリースバージョン表記（例: `"v2.0.6"` または `"開発中 (未リリース)"`） */
  readonly version?: string;
  /** リリース日（YYYY-MM-DD） */
  readonly date?: string;
  /** リリースに含まれるコミット一覧 */
  readonly commits?: ReadonlyArray<
    string | { readonly message?: string; readonly subject?: string }
  >;
}

const INTERNAL_COMMIT_PATTERN =
  /^(?:dev|chore|ci|test|build)(?:\([^)]*\))?!?\s*[:：]/i;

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
export const CHANGELOG_CATEGORY_META: Readonly<
  Record<ChangelogCategory, ChangelogCategoryMeta>
> = {
  add: {
    category: "add",
    label: "新機能・追加",
    icon: "add_circle",
    tone: "primary",
    order: 0,
  },
  change: {
    category: "change",
    label: "変更・改善",
    icon: "published_with_changes",
    tone: "secondary",
    order: 1,
  },
  fix: {
    category: "fix",
    label: "不具合修正",
    icon: "bug_report",
    tone: "tertiary",
    order: 2,
  },
  remove: {
    category: "remove",
    label: "削除・廃止",
    icon: "remove_circle",
    tone: "error",
    order: 3,
  },
  dev: {
    category: "dev",
    label: "内部改善",
    icon: "construction",
    tone: "neutral",
    order: 4,
  },
  other: {
    category: "other",
    label: "その他",
    icon: "notes",
    tone: "neutral",
    order: 5,
  },
};

/**
 * 標準のカテゴリ表示順
 */
export const DEFAULT_CHANGELOG_CATEGORY_ORDER: readonly ChangelogCategory[] = [
  "add",
  "change",
  "fix",
  "remove",
  "dev",
  "other",
];

const PREFIX_PATTERN = /^\s*(add|change|fix|remove|dev)\s*:\s*/i;

/**
 * コミットメッセージ先頭プレフィックスからカテゴリを判定する
 * @param message コミットメッセージ文字列
 */
export function classifyChangelogCommit(message: string): ChangelogCategory {
  const match = PREFIX_PATTERN.exec(message);
  if (!match?.[1]) {
    return "other";
  }
  const normalized = match[1].toLowerCase();
  switch (normalized) {
    case "add":
    case "change":
    case "fix":
    case "remove":
    case "dev":
      return normalized;
    default:
      return "other";
  }
}

/**
 * コミットメッセージ先頭の `Add:` 等のカテゴリプレフィックスを除去して要約文を返す
 * @param message コミットメッセージ文字列
 */
export function stripChangelogPrefix(message: string): string {
  const firstLine = message.split(/\r?\n/, 1)[0] ?? "";
  return firstLine.replace(PREFIX_PATTERN, "").trim();
}

/**
 * 単一コミットをカテゴリと要約文付きのエントリへ変換する
 * @param commit コミット情報
 */
export function parseChangelogEntry<T extends ChangelogCommitInput>(
  commit: T,
): ParsedChangelogEntry<T> {
  return {
    commit,
    category: classifyChangelogCommit(commit.message),
    summary: stripChangelogPrefix(commit.message),
  };
}

/**
 * コミット一覧をカテゴリ別に分類・グルーピングして返す（空グループは除外）
 * @param commits コミット情報配列
 * @param options フィルタおよび並び順オプション
 */
export function groupChangelogCommits<T extends ChangelogCommitInput>(
  commits: readonly T[],
  options: GroupChangelogOptions = {},
): ChangelogGroup<T>[] {
  const includeDev = options.includeDev ?? true;
  const includeOther = options.includeOther ?? true;
  const order = options.categoryOrder ?? DEFAULT_CHANGELOG_CATEGORY_ORDER;

  const buckets = new Map<ChangelogCategory, ParsedChangelogEntry<T>[]>();
  for (const commit of commits) {
    const entry = parseChangelogEntry(commit);
    if (!includeDev && entry.category === "dev") {
      continue;
    }
    if (!includeOther && entry.category === "other") {
      continue;
    }
    const existing = buckets.get(entry.category);
    if (existing) {
      existing.push(entry);
    } else {
      buckets.set(entry.category, [entry]);
    }
  }

  const groups: ChangelogGroup<T>[] = [];
  for (const category of order) {
    const entries = buckets.get(category);
    if (!entries || entries.length === 0) {
      continue;
    }
    groups.push({
      category,
      meta: CHANGELOG_CATEGORY_META[category],
      entries,
    });
    buckets.delete(category);
  }

  for (const [category, entries] of buckets) {
    if (entries.length === 0) {
      continue;
    }
    groups.push({
      category,
      meta: CHANGELOG_CATEGORY_META[category],
      entries,
    });
  }

  return groups;
}

/**
 * `@ankred/toolkit-dev/vite` が注入した変更履歴リリース配列から内部コミットを除外し、
 * `SettingsAboutPanel` 互換のリリース一覧へ整形する
 */
export function buildAboutChangelogReleases(
  rawReleases: readonly RawChangelogRelease[],
): SettingsChangelogRelease[] {
  const result: SettingsChangelogRelease[] = [];
  for (const rel of rawReleases) {
    const rawVersion = (rel.version ?? "").trim();
    if (!rawVersion) continue;
    const version = /^\d+\.\d+\.\d+/.test(rawVersion)
      ? `v${rawVersion}`
      : rawVersion;
    const commits: { message: string }[] = [];
    for (const item of rel.commits ?? []) {
      const message = (
        typeof item === "string" ? item : (item.message ?? item.subject ?? "")
      ).trim();
      if (
        !message ||
        INTERNAL_COMMIT_PATTERN.test(message) ||
        /^temp$/i.test(message)
      ) {
        continue;
      }
      commits.push({ message });
    }
    if (commits.length === 0) continue;
    result.push({
      version,
      ...(rel.date ? { date: rel.date } : {}),
      commits,
    });
  }
  return result;
}
