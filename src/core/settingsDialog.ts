/**
 * 共通設定ダイアログおよびソフトウェア情報パネルの純粋補助ロジック
 */
import type { SettingsCategoryItem } from "./types.ts";

/**
 * 設定ダイアログが 2 ペイン表示（PC）から単一画面遷移（モバイル）へ切り替わる幅しきい値（px）
 */
export const SETTINGS_DIALOG_BREAKPOINT_PX = 760;

/**
 * 許可する外部リンクの URL スキーム一覧
 */
const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);

/**
 * 指定されたカテゴリ ID から実際に表示する有効カテゴリを解決する
 *
 * 未指定または一覧に存在しない ID の場合は先頭カテゴリを返す。一覧が空の場合は `null`。
 * @param categories カテゴリ項目配列
 * @param activeCategoryId 選択候補のカテゴリ ID
 */
export function resolveActiveSettingsCategory(
  categories: readonly SettingsCategoryItem[],
  activeCategoryId?: string,
): SettingsCategoryItem | null {
  if (categories.length === 0) {
    return null;
  }
  if (activeCategoryId) {
    const matched = categories.find((item) => item.id === activeCategoryId);
    if (matched) {
      return matched;
    }
  }
  return categories[0] ?? null;
}

/**
 * 外部リンク URL が安全なスキーム（`https:` / `http:` / `mailto:`）であるか検証し、安全な場合のみ返す
 * @param url 検証対象の URL 文字列
 */
export function sanitizeExternalUrl(url?: string): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed) {
    return undefined;
  }
  try {
    const parsed = new URL(trimmed);
    return ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)
      ? parsed.toString()
      : undefined;
  } catch {
    return undefined;
  }
}
