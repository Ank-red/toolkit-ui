/** BeerCSS 同梱 CSS から未使用アイコン書体定義と外部 CDN フォールバックを除去する Vite プラグイン */
/** Vite プラグインとの構造的互換型（`vite` へのランタイム依存を回避） */
export interface BeerCssFontSanitizerPlugin {
  readonly name: string;
  readonly enforce: "pre";
  readonly transform: (
    code: string,
    id: string,
  ) => {
    readonly code: string;
    readonly map: null;
  } | null;
}
/**
 * BeerCSS CSS 文字列から未使用の `@font-face` と CDN フォールバック URL を取り除く
 *
 * `Material Symbols Outlined` のローカル `url(material-symbols-outlined.woff2)`
 * は保持する。
 *
 * @deprecated BeerCSS 依存を撤廃した後継の `aquarim` (`aquarim/vite`) へ移行してください。
 */
export declare function sanitizeBeerCssFonts(css: string): string;
/**
 * `beercss/dist/cdn/beer(.min).css` に対して事前フォント整理を適用する Vite プラグイン
 *
 * @deprecated BeerCSS 依存を撤廃した後継の `aquarim` (`aquarim/vite`) へ移行してください。
 */
export declare function beerCssFontSanitizerPlugin(): BeerCssFontSanitizerPlugin;
