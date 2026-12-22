import type { Component, Snippet } from "svelte";
import type {
  SettingsChangelogRelease,
  SettingsLicenseItem,
} from "../core/types.js";

/** SettingsAboutPanel コンポーネントが受け取る Props */
export interface SettingsAboutPanelProps {
  /** アプリケーション表示名 */
  readonly appName: string;
  /** バージョン文字列（例: `"1.2.0"` または `"v1.2.0"`） */
  readonly version: string;
  /** アプリケーション概要説明 */
  readonly description?: string;
  /** ライセンス表記ラベル（例: `"MPL-2.0"`） */
  readonly license?: string;
  /** ライセンスリンク URL */
  readonly licenseUrl?: string;
  /** 著者・開発元名称 */
  readonly author?: string;
  /** 著者・開発元リンク URL */
  readonly authorUrl?: string;
  /** リポジトリ URL */
  readonly repositoryUrl?: string;
  /** リポジトリリンクの表示ラベル（既定: `"リポジトリ"`） */
  readonly repositoryLabel?: string;
  /** Material Symbols アイコン名（`iconSrc` 未指定時に表示） */
  readonly icon?: string;
  /** アプリアイコン画像 URL */
  readonly iconSrc?: string;
  /** アプリアイコン画像の代替テキスト（装飾用途では既定 `""`） */
  readonly iconAlt?: string;
  /** サードパーティ等のライセンス表記一覧 */
  readonly licenses?: readonly SettingsLicenseItem[];
  /** バージョン別の変更履歴一覧 */
  readonly changelog?: readonly SettingsChangelogRelease[];
  /** 変更履歴に `dev` カテゴリを含めるか（既定: `false`） */
  readonly includeDevCommits?: boolean;
  /** アップデート状態・更新ボタン領域を描画する任意スニペット */
  readonly updateSection?: Snippet;
}

declare const SettingsAboutPanel: Component<SettingsAboutPanelProps>;
export default SettingsAboutPanel;
