/** BeerCSS 同梱 CSS から未使用アイコン書体定義と外部 CDN フォールバックを除去する Vite プラグイン */

/** 除去対象の未使用 Material Symbols ファミリ名パターン */
const UNUSED_FONT_FACE_PATTERN =
  /@font-face\s*\{[^{}]*font-family\s*:\s*["']?Material Symbols (?:Rounded|Sharp|Subset)["']?\s*;[^{}]*\}/gi;

/** `src:` 内から `cdn.jsdelivr.net` へのフォールバック URL 項目を除去するパターン */
const JSDELIVR_FALLBACK_PATTERN =
  /,\s*url\(\s*["']?https:\/\/cdn\.jsdelivr\.net\/[^)"']+["']?\s*\)(?:\s*format\(\s*["'][^"']*["']\s*\))?/gi;

/** 対象 BeerCSS CSS ファイルのパス判定パターン */
const BEERCSS_CSS_PATH_PATTERN =
  /\/node_modules\/beercss\/dist\/cdn\/beer(?:\.min)?\.css$/i;

/** Vite プラグインとの構造的互換型（`vite` へのランタイム依存を回避） */
export interface BeerCssFontSanitizerPlugin {
  readonly name: string;
  readonly enforce: "pre";
  readonly transform: (
    code: string,
    id: string,
  ) => { readonly code: string; readonly map: null } | null;
}

/**
 * BeerCSS CSS 文字列から未使用の `@font-face` と CDN フォールバック URL を取り除く
 *
 * `Material Symbols Outlined` のローカル `url(material-symbols-outlined.woff2)`
 * は保持する。
 *
 * @deprecated BeerCSS 依存を撤廃した後継の `aquarim` (`aquarim/vite`) へ移行してください。
 */
export function sanitizeBeerCssFonts(css: string): string {
  const sanitized = css
    .replace(UNUSED_FONT_FACE_PATTERN, "")
    .replace(JSDELIVR_FALLBACK_PATTERN, "");
  if (/cdn\.jsdelivr\.net/i.test(sanitized)) {
    console.warn(
      "[toolkit-ui/vite] BeerCSS CSS 内に除去できない cdn.jsdelivr.net 参照が残存しています。",
    );
  }
  return sanitized;
}

/**
 * `beercss/dist/cdn/beer(.min).css` に対して事前フォント整理を適用する Vite プラグイン
 *
 * @deprecated BeerCSS 依存を撤廃した後継の `aquarim` (`aquarim/vite`) へ移行してください。
 */
export function beerCssFontSanitizerPlugin(): BeerCssFontSanitizerPlugin {
  return {
    name: "ankred-beercss-font-sanitizer",
    enforce: "pre",
    transform(code, id) {
      const normalized = id.replaceAll("\\", "/").split("?")[0] ?? "";
      if (!BEERCSS_CSS_PATH_PATTERN.test(normalized)) {
        return null;
      }
      const sanitized = sanitizeBeerCssFonts(code);
      if (sanitized === code) {
        console.warn(
          `[toolkit-ui/vite] ${normalized} から除去対象のフォント定義または CDN 参照が見つかりませんでした。`,
        );
        return null;
      }
      return {
        code: sanitized,
        map: null,
      };
    },
  };
}
