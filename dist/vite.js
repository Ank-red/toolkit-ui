const UNUSED_FONT_FACE_PATTERN =
  /@font-face\s*\{[^{}]*font-family\s*:\s*["']?Material Symbols (?:Rounded|Sharp|Subset)["']?\s*;[^{}]*\}/gi;
const JSDELIVR_FALLBACK_PATTERN =
  /,\s*url\(\s*["']?https:\/\/cdn\.jsdelivr\.net\/[^)"']+["']?\s*\)(?:\s*format\(\s*["'][^"']*["']\s*\))?/gi;
const BEERCSS_CSS_PATH_PATTERN =
  /\/node_modules\/beercss\/dist\/cdn\/beer(?:\.min)?\.css$/i;
export function sanitizeBeerCssFonts(css) {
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
export function beerCssFontSanitizerPlugin() {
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
