/**
 * 共通設定ダイアログおよびソフトウェア情報パネルの純粋補助ロジック
 */
import type { SettingsCategoryItem } from "./types.js";
/**
 * 設定ダイアログが 2 ペイン表示（PC）から単一画面遷移（モバイル）へ切り替わる幅しきい値（px）
 */
export declare const SETTINGS_DIALOG_BREAKPOINT_PX = 760;
/**
 * 指定されたカテゴリ ID から実際に表示する有効カテゴリを解決する
 *
 * 未指定または一覧に存在しない ID の場合は先頭カテゴリを返す。一覧が空の場合は `null`。
 * @param categories カテゴリ項目配列
 * @param activeCategoryId 選択候補のカテゴリ ID
 */
export declare function resolveActiveSettingsCategory(
  categories: readonly SettingsCategoryItem[],
  activeCategoryId?: string,
): SettingsCategoryItem | null;
/**
 * 外部リンク URL が安全なスキーム（`https:` / `http:` / `mailto:`）であるか検証し、安全な場合のみ返す
 * @param url 検証対象の URL 文字列
 */
export declare function sanitizeExternalUrl(url?: string): string | undefined;
