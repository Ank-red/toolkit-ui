import { describe, expect, test } from "bun:test";
import { registerSvelteRunesTestLoader } from "@ankred/toolkit-dev/testing";
import { compileModule } from "svelte/compiler";

registerSvelteRunesTestLoader(compileModule);

const { mountTitlebar } = await import("../src/svelte.ts");

describe("mountTitlebar", () => {
  test("SSR 等の非 DOM 環境（document 不在時）では例外を投げず無操作ハンドルを返す", () => {
    const handle = mountTitlebar({
      title: "SSR App",
      version: "1.0.0",
    });

    expect(() => handle.update({ subtitle: "updated" })).not.toThrow();
    expect(() => handle.destroy()).not.toThrow();
  });

  test("document.body が null で target 未指定の場合は明示的エラーを投げる", () => {
    const globalObj = globalThis as { document?: unknown };
    const originalDocument = globalObj.document;
    globalObj.document = { body: null };
    try {
      expect(() =>
        mountTitlebar({
          title: "Early Head Script App",
        }),
      ).toThrow(/マウント先要素が見つかりません/);
    } finally {
      if (originalDocument === undefined) {
        delete globalObj.document;
      } else {
        globalObj.document = originalDocument;
      }
    }
  });
});
