import type { Component, Snippet } from "svelte";
import type { SettingsCategoryItem } from "../core/types.js";

/** SettingsDialog コンポーネントが受け取る Props */
export interface SettingsDialogProps {
  /** ダイアログの開閉状態（双方向バインド対応、既定: `false`） */
  open?: boolean;
  /** 左ナビ（狭幅時は一覧画面）に表示するカテゴリ定義一覧 */
  readonly categories: readonly SettingsCategoryItem[];
  /** 現在選択中のカテゴリ ID（双方向バインド対応、未設定時は先頭カテゴリを自動選択） */
  activeCategoryId?: string;
  /** ダイアログ見出しタイトル（既定: `"設定"`） */
  readonly title?: string;
  /** ダイアログが閉じられた際の通知コールバック */
  readonly onClose?: () => void;
  /** 選択中カテゴリの内容を描画するスニペット */
  readonly panel: Snippet<[SettingsCategoryItem]>;
  /** ヘッダー右端（閉じるボタン左）に追加する任意アクションスニペット */
  readonly headerActions?: Snippet;
}

declare const SettingsDialog: Component<SettingsDialogProps>;
export default SettingsDialog;
