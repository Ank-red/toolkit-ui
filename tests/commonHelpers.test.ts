import { describe, expect, test } from "bun:test";
import { buildAboutChangelogReleases } from "../src/core/changelogGroup.ts";
import { runViewTransition } from "../src/core/viewTransition.ts";

describe("toolkit-ui 共通ヘルパー（変更履歴整形・View Transition）", () => {
  test("buildAboutChangelogReleases が v 接頭辞正規化・内部コミット除外・空リリース除外を行う", () => {
    const releases = buildAboutChangelogReleases([
      {
        version: "1.2.3",
        date: "2026-12-25",
        commits: [
          "Add: 検索を追加",
          { message: "Dev: リファクタ" },
          { subject: "chore(ci): update" },
          { message: "temp" },
          { subject: "Fix: 表示崩れを修正" },
        ],
      },
      {
        version: "開発中 (未リリース)",
        commits: ["Dev: 内部のみ", "ci: テスト修正"],
      },
      {
        version: "   ",
        commits: ["Add: 無視される"],
      },
      {
        version: "v2.0.0",
        commits: ["Change: 既定値を改善"],
      },
    ]);

    expect(releases).toEqual([
      {
        version: "v1.2.3",
        date: "2026-12-25",
        commits: [
          { message: "Add: 検索を追加" },
          { message: "Fix: 表示崩れを修正" },
        ],
      },
      {
        version: "v2.0.0",
        commits: [{ message: "Change: 既定値を改善" }],
      },
    ]);
  });

  test("runViewTransition が非 DOM 環境・reduceMotion・prefers-reduced-motion では即座に update を実行する", () => {
    let calls = 0;
    runViewTransition(() => {
      calls += 1;
    });
    expect(calls).toBe(1);

    const origDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const origMatchMedia = Object.getOwnPropertyDescriptor(
      globalThis,
      "matchMedia",
    );

    try {
      let vtCalled = 0;
      Object.defineProperty(globalThis, "document", {
        value: {
          startViewTransition: (cb: () => void) => {
            vtCalled += 1;
            cb();
          },
        },
        configurable: true,
        writable: true,
      });

      // reduceMotion: true の場合は startViewTransition を呼ばない
      Object.defineProperty(globalThis, "matchMedia", {
        value: () => ({ matches: false }),
        configurable: true,
        writable: true,
      });
      runViewTransition(
        () => {
          calls += 1;
        },
        { reduceMotion: true },
      );
      expect(vtCalled).toBe(0);
      expect(calls).toBe(2);

      // OS prefers-reduced-motion: reduce の場合も呼ばない
      Object.defineProperty(globalThis, "matchMedia", {
        value: () => ({ matches: true }),
        configurable: true,
        writable: true,
      });
      runViewTransition(() => {
        calls += 1;
      });
      expect(vtCalled).toBe(0);
      expect(calls).toBe(3);

      // 通常時は startViewTransition 経由で update が実行される
      Object.defineProperty(globalThis, "matchMedia", {
        value: () => ({ matches: false }),
        configurable: true,
        writable: true,
      });
      runViewTransition(() => {
        calls += 1;
      });
      expect(vtCalled).toBe(1);
      expect(calls).toBe(4);
    } finally {
      if (origDocument) {
        Object.defineProperty(globalThis, "document", origDocument);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (origMatchMedia) {
        Object.defineProperty(globalThis, "matchMedia", origMatchMedia);
      } else {
        Reflect.deleteProperty(globalThis, "matchMedia");
      }
    }
  });
});
