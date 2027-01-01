/** 公開 Svelte 5 コンポーネント Props 型の単一正本定義 */

import type { Snippet } from "svelte";
import type {
  DialogSize,
  FieldDropdownOption,
  FieldDropdownValue,
  SettingsCategoryItem,
  SettingsChangelogRelease,
  SettingsLicenseItem,
  TitlebarOptions,
} from "./types.ts";
import type {
  AvailableUpdateCandidate,
  UpdateChannel,
  UpdateChannelOption,
  UpdateScope,
} from "./updater.ts";

/**
 * BarTitle コンポーネントが受け取る Props
 *
 * @deprecated 後継の `aquarim/svelte` (`BarTitleProps`) へ移行してください。
 */
export interface BarTitleProps extends TitlebarOptions {
  /** 左側領域の先頭に追加する任意スニペット */
  readonly leading?: Snippet;
  /** 中央タイトル領域を差し替える任意スニペット */
  readonly center?: Snippet;
  /** 右側領域の先頭に追加する任意スニペット */
  readonly trailing?: Snippet;
}

/**
 * Dialog コンポーネントが受け取る Props
 *
 * @deprecated 後継の `aquarim/svelte` (`DialogProps`) へ移行してください。
 */
export interface DialogProps {
  /** ダイアログの開閉状態（双方向バインド対応、既定: `false`） */
  open?: boolean;
  /** ヘッダー見出しタイトル（未指定時は `ariaLabel` を指定推奨） */
  readonly title?: string;
  /** 見出し左横に表示する Material Symbols アイコン名（省略可） */
  readonly icon?: string;
  /** `title` 未指定時のアクセシビリティ用ラベル */
  readonly ariaLabel?: string;
  /** ダイアログ幅サイズプリセット（既定: `"md"`） */
  readonly size?: DialogSize;
  /**
   * 背景クリック・Escape キー・閉じるボタンで閉じられるか（既定: `true`）
   *
   * 処理中ロックなどで閉鎖を一時抑止したい場合は `false` を指定する。
   */
  readonly dismissible?: boolean;
  /** 狭幅画面（760px 未満）で全画面表示へ切り替えるか（既定: `false`） */
  readonly mobileFullscreen?: boolean;
  /** 本文領域の高さをダイアログ上限いっぱいまで確保するか（既定: `false`） */
  readonly fillHeight?: boolean;
  /** 本文領域の内側余白・既定スクロールを外し、子要素側でペイン分割を制御するか（既定: `false`） */
  readonly flushBody?: boolean;
  /** ヘッダー右端に閉じるボタンを表示するか（既定: `true`） */
  readonly showCloseButton?: boolean;
  /** 閉じるボタンの `aria-label`（既定: `"閉じる"`） */
  readonly closeLabel?: string;
  /** ダイアログが閉じられた際の通知コールバック */
  readonly onClose?: () => void;
  /** ヘッダー左端（タイトル前）に配置する任意スニペット */
  readonly headerLeading?: Snippet;
  /** ヘッダー右端（閉じるボタン左）に配置する任意スニペット */
  readonly headerActions?: Snippet;
  /** ダイアログ本文スニペット */
  readonly children: Snippet;
  /** ダイアログ下部フッター（アクションボタン群等）スニペット */
  readonly footer?: Snippet;
}

/**
 * SettingsDialog コンポーネントが受け取る Props
 *
 * @deprecated 後継の `aquarim/svelte` (`SettingsDialogProps`) へ移行してください。
 */
export interface SettingsDialogProps {
  /** ダイアログの開閉状態（双方向バインド対応、既定: `false`） */
  open?: boolean;
  /** 左ナビ（狭幅時は一覧画面）に表示するカテゴリ定義一覧 */
  readonly categories: readonly SettingsCategoryItem[];
  /** 現在選択中のカテゴリ ID（双方向バインド対応、未設定時は先頭カテゴリを自動選択） */
  activeCategoryId?: string;
  /** ダイアログ見出しタイトル（既定: `"設定"`） */
  readonly title?: string;
  /** 背景クリック・Escape キー・閉じるボタンで閉じられるか（既定: `true`） */
  readonly dismissible?: boolean;
  /** ダイアログが閉じられた際の通知コールバック */
  readonly onClose?: () => void;
  /** 選択中カテゴリの内容を描画するスニペット */
  readonly panel: Snippet<[SettingsCategoryItem]>;
  /** ヘッダー右端（閉じるボタン左）に追加する任意アクションスニペット */
  readonly headerActions?: Snippet;
}

/**
 * SettingsAboutPanel コンポーネントが受け取る Props
 *
 * @deprecated 後継の `aquarim/svelte` (`AboutPanelProps`) へ移行してください。
 */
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

/**
 * FieldDropdown コンポーネントが受け取る Props
 *
 * @deprecated 後継の `aquarim/svelte` (`SelectProps`) へ移行してください。
 */
export interface FieldDropdownProps {
  /** 現在選択されている値（双方向バインド対応） */
  value: FieldDropdownValue;
  /** 選択肢定義配列 */
  readonly options: readonly FieldDropdownOption[];
  /** 上部に表示するフィールドラベル（省略可） */
  readonly label?: string;
  /** アクセシビリティ用ラベル（`label` 未指定時に推奨） */
  readonly ariaLabel?: string;
  /** 操作を無効化するか（既定: `false`） */
  readonly disabled?: boolean;
  /** 親コンテナ幅いっぱいに広げるか（既定: `false`） */
  readonly full?: boolean;
  /** 値変更時に呼ばれるコールバック */
  readonly onchange?: (value: FieldDropdownValue) => void;
}

/**
 * SettingsUpdatePanel コンポーネントが受け取る Props
 *
 * @deprecated 後継の `aquarim/svelte` (`UpdatePanelProps`) へ移行してください。
 */
export interface SettingsUpdatePanelProps {
  /** 現在のアプリバージョン文字列 */
  readonly currentVersion: string;
  /** 現在選択中の更新チャンネル */
  readonly channel: UpdateChannel;
  /** 表示するチャンネル選択肢一覧（既定: 3 チャンネル `UPDATE_CHANNEL_OPTIONS`） */
  readonly channels?: readonly UpdateChannelOption[];
  /** デスクトップ自動更新が利用可能な実行環境か（既定: `true`） */
  readonly isDesktop?: boolean;
  /** 更新確認通信を実行中か（既定: `false`） */
  readonly isChecking?: boolean;
  /** ダウンロード・適用を実行中か（既定: `false`） */
  readonly isUpdating?: boolean;
  /** ダウンロード進捗率（0〜100、既定: `0`） */
  readonly progressPercent?: number;
  /** ダウンロード容量詳細ラベル（例: `"4.2 MB / 10.5 MB"`、省略可） */
  readonly progressDetail?: string;
  /** 同一メジャーバージョンの利用可能更新候補 */
  readonly availableUpdate?: AvailableUpdateCandidate | null;
  /** 次期メジャー（大型）の利用可能更新候補 */
  readonly availableMajorUpdate?: AvailableUpdateCandidate | null;
  /** LTS サポート終了（EOL）警告を表示するか（既定: `false`） */
  readonly isLtsEol?: boolean;
  /** エラーメッセージ（空でない場合にエラー枠を表示） */
  readonly errorMessage?: string;
  /** 確認完了等の案内メッセージ */
  readonly statusMessage?: string;
  /** `isDesktop: false` 時に表示する案内文 */
  readonly unsupportedMessage?: string;
  /** 更新チャンネル切替コールバック */
  readonly onChannelChange?: (channel: UpdateChannel) => void;
  /** 更新確認ボタン押下コールバック */
  readonly onCheck?: () => void;
  /** 更新適用ボタン押下コールバック */
  readonly onInstall?: (scope: UpdateScope) => void;
}
