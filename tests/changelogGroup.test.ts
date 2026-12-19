import { describe, expect, test } from "bun:test";
import {
  CHANGELOG_CATEGORY_META,
  classifyChangelogCommit,
  groupChangelogCommits,
  parseChangelogEntry,
  stripChangelogPrefix,
} from "../src/core/changelogGroup.ts";

describe("changelogGroup", () => {
  test("プレフィックスからカテゴリを判定する（大文字小文字・前後空白を吸収）", () => {
    expect(classifyChangelogCommit("Add: 新機能を追加")).toBe("add");
    expect(classifyChangelogCommit("  change: 表示を改善")).toBe("change");
    expect(classifyChangelogCommit("FIX: 軽微な不具合を修正")).toBe("fix");
    expect(classifyChangelogCommit("Remove: 古い設定を削除")).toBe("remove");
    expect(classifyChangelogCommit("Dev: テスト基盤を整理")).toBe("dev");
    expect(classifyChangelogCommit("Misc update")).toBe("other");
    expect(classifyChangelogCommit("")).toBe("other");
  });

  test("プレフィックスを除去して先頭行の要約を返す", () => {
    expect(stripChangelogPrefix("Add: 検索機能を追加")).toBe("検索機能を追加");
    expect(stripChangelogPrefix("Fix: 改行付き\n詳細本文")).toBe("改行付き");
    expect(stripChangelogPrefix("プレフィックスなし")).toBe(
      "プレフィックスなし",
    );
  });

  test("単一コミットのパースで元データを保持する", () => {
    const parsed = parseChangelogEntry({
      hash: "abc1234",
      message: "Change: 配色を見直し",
    });
    expect(parsed.category).toBe("change");
    expect(parsed.summary).toBe("配色を見直し");
    expect(parsed.commit.hash).toBe("abc1234");
  });

  test("カテゴリ別グルーピング（順序維持・空グループ除外）", () => {
    const commits = [
      { id: 1, message: "Fix: 表示崩れを修正" },
      { id: 2, message: "Add: 書き出し機能を追加" },
      { id: 3, message: "Dev: 型定義を整理" },
      { id: 4, message: "Fix: 保存失敗を修正" },
      { id: 5, message: "ドキュメント更新" },
    ];

    const groups = groupChangelogCommits(commits);
    expect(groups.map((g) => g.category)).toEqual([
      "add",
      "fix",
      "dev",
      "other",
    ]);
    expect(groups[0]?.meta).toEqual(CHANGELOG_CATEGORY_META.add);
    expect(groups[1]?.entries.map((e) => e.commit.id)).toEqual([1, 4]);
  });

  test("includeDev / includeOther / categoryOrder オプション", () => {
    const commits = [
      { message: "Dev: 内部整理" },
      { message: "Fix: 修正" },
      { message: "Add: 追加" },
      { message: "その他メモ" },
    ];

    const userFacing = groupChangelogCommits(commits, {
      includeDev: false,
      includeOther: false,
      categoryOrder: ["fix", "add"],
    });
    expect(userFacing.map((g) => g.category)).toEqual(["fix", "add"]);
  });
});
