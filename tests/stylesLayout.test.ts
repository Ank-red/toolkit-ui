import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dir, "..");
const SRC_STYLES_PATH = path.resolve(REPO_ROOT, "src/styles.css");
const DIST_STYLES_PATH = path.resolve(REPO_ROOT, "dist/styles.css");
const PACKAGE_JSON_PATH = path.resolve(REPO_ROOT, "package.json");

/** CSS テキストから指定セレクタの宣言ブロック本文を取得する */
function extractRuleBody(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, "m");
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const match = pattern.exec(withoutComments);
  return match?.[1] ?? "";
}

describe("styles.css レイアウト干渉回避の回帰検証", () => {
  for (const [label, filePath] of [
    ["src/styles.css", SRC_STYLES_PATH],
    ["dist/styles.css", DIST_STYLES_PATH],
  ] as const) {
    test(`${label} が BeerCSS :has(> main) および main の制約を解除する宣言を保持すること`, () => {
      const css = readFileSync(filePath, "utf8");

      const scrollBody = extractRuleBody(css, ".ank-app-scroll");
      expect(scrollBody).toContain("display: block");
      expect(scrollBody).toContain("min-block-size: 0");
      expect(scrollBody).toContain("overflow-y: auto");

      const mainBody = extractRuleBody(css, ".ank-app-scroll > main");
      expect(mainBody).toContain("grid-area: auto");
      expect(mainBody).toContain("min-block-size: auto");
      expect(mainBody).toContain("overflow: visible");

      const rootBody = extractRuleBody(css, ":root");
      const tokenOrder = [
        "--ank-z-base",
        "--ank-z-canvas-controls",
        "--ank-z-hud",
        "--ank-z-floating",
        "--ank-z-drawer",
        "--ank-z-header",
        "--ank-z-dialog",
        "--ank-z-toast",
      ] as const;
      let prevZ = 0;
      for (const token of tokenOrder) {
        const match = new RegExp(`${token}\\s*:\\s*(\\d+)`).exec(rootBody);
        expect(match).not.toBeNull();
        const currentZ = Number(match?.[1] ?? 0);
        expect(currentZ).toBeGreaterThan(prevZ);
        prevZ = currentZ;
      }
    });
  }

  test("package.json の sideEffects が CSS ファイルを保護していること", () => {
    const pkg = JSON.parse(readFileSync(PACKAGE_JSON_PATH, "utf8")) as {
      sideEffects?: unknown;
    };
    expect(pkg.sideEffects).toEqual(["*.css"]);
  });
});
