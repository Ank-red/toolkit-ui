/**
 * Tauri 非依存のヘッドレス自動更新コントローラ・SemVer 選定ユーティリティ (`@ankred/toolkit-ui/updater`)
 *
 * `@tauri-apps/*` への静的依存を持たず、バックエンド IPC 呼び出しはコールバック注入で受け取る。
 * チャンネル高速切替時の非同期競合は世代番号で破棄し、承認済み `expectedVersion` をそのままインストール層へ渡す。
 */
/** 更新チャンネル種別（安定版・プレリリース版・LTS 保守版） */
export type UpdateChannel = "stable" | "pre-release" | "lts";
/** 更新チャンネル選択肢の表示定義 */
export interface UpdateChannelOption {
  readonly value: UpdateChannel;
  readonly label: string;
}
/** 公開デスクトップアプリ標準の 3 更新チャンネル選択肢 */
export declare const UPDATE_CHANNEL_OPTIONS: readonly UpdateChannelOption[];
/** 入力値が有効な `UpdateChannel` かどうかを判定する型ガード */
export declare function isValidUpdateChannel(
  value: unknown,
): value is UpdateChannel;
/** 更新スコープ種別 */
export type UpdateScope = "same-major" | "major";
/** パース済み SemVer 構造体 */
export interface ParsedSemver {
  /** メジャーバージョン番号（0 以上の整数） */
  readonly major: number;
  /** マイナーバージョン番号（0 以上の整数） */
  readonly minor: number;
  /** パッチバージョン番号（0 以上の整数） */
  readonly patch: number;
  /** プレリリース識別子配列（安定版は空配列） */
  readonly prerelease: string[];
}
/** ダウンロードリンクとして既定許可するホスト名一覧（小文字） */
export declare const ALLOWED_RELEASE_DOWNLOAD_HOSTS: ReadonlySet<string>;
/** GitHub Releases から抽出した同一メジャー／メジャー引き上げ別エンドポイント */
export interface SelectedUpdateEndpoints {
  readonly sameMajorEndpoint: string | null;
  readonly sameMajorTag: string | null;
  readonly majorUpgradeEndpoint: string | null;
  readonly majorUpgradeTag: string | null;
  readonly hasAnyChannelRelease: boolean;
  /** LTS チャンネル選択時に現在メジャーが最新安定版より 2 世代以上古くサポート終了（EOL）状態か */
  readonly isLtsEol?: boolean;
}
/** 承認・適用対象の更新候補（エンドポイントと確認済みバージョンを不可分に保持） */
export interface AvailableUpdateCandidate {
  readonly version: string;
  readonly body: string;
  readonly date: string | null;
  readonly endpoint: string;
  readonly scope: UpdateScope;
}
/** 更新確認の候補要約 */
export interface UpdateCheckSummary {
  readonly sameMajor: AvailableUpdateCandidate | null;
  readonly majorUpgrade: AvailableUpdateCandidate | null;
}
/** `check()` の詳細戻り値（古い世代の応答破棄フラグ・LTS EOL 判定付き） */
export interface UpdateCheckOutcome extends UpdateCheckSummary {
  readonly notice: string;
  readonly stale: boolean;
  readonly isLtsEol?: boolean;
}
/** ダウンロード進捗ペイロード */
export interface UpdateProgressPayload {
  readonly downloadedBytes: number;
  readonly totalBytes: number | null;
  readonly percent: number;
}
/** 注入バックエンドの更新確認結果 */
export interface UpdateBackendCheckResult {
  readonly available: boolean;
  readonly currentVersion: string;
  readonly version: string | null;
  readonly body: string | null;
  readonly date: string | null;
}
/** 任意ストレージ互換インタフェース */
export interface UpdateStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
/** `createUpdateController` の設定オプション */
export interface CreateUpdateControllerOptions {
  /** 現在のアプリバージョン文字列 */
  readonly appVersion: string;
  /** 選択チャンネルの永続化キー */
  readonly channelStorageKey: string;
  /** GitHub Releases API URL */
  readonly releasesApiUrl: string;
  /** 安定版 API 制限時フォールバック用 `latest.json` URL */
  readonly stableFallbackEndpoint: string;
  /** 許可ダウンロードホスト集合（省略時は GitHub Releases 公式ホスト） */
  readonly allowedDownloadHosts?: ReadonlySet<string>;
  /** 実行環境で自動更新が利用可能か判定する関数 */
  readonly isSupported: () => boolean;
  /** 指定エンドポイントで更新有無を照会するバックエンド処理 */
  readonly checkEndpoint: (
    endpoint: string,
  ) => Promise<UpdateBackendCheckResult>;
  /** 指定エンドポイントと承認済みバージョンを照合のうえ適用するバックエンド処理 */
  readonly installEndpoint: (params: {
    readonly endpoint: string;
    readonly expectedVersion: string;
    readonly onProgress?: (progress: UpdateProgressPayload) => void;
  }) => Promise<{
    readonly shouldRelaunch: boolean;
  }>;
  /** 適用後の再起動処理（`shouldRelaunch: true` 時に実行） */
  readonly relaunchApp?: () => Promise<void>;
  /** `fetch` 差し替え（テスト用） */
  readonly fetchFn?: typeof fetch;
  /** 永続化ストレージ差し替え（テスト用） */
  readonly storage?: UpdateStorageAdapter;
}
/** ヘッドレス自動更新コントローラ */
export interface UpdateController {
  getChannel(): UpdateChannel;
  setChannel(channel: UpdateChannel): void;
  getLastCheckNotice(): string;
  isInstalling(): boolean;
  check(
    channel?: UpdateChannel,
    options?: {
      readonly throwOnError?: boolean;
    },
  ): Promise<UpdateCheckOutcome>;
  install(
    scope?: UpdateScope,
    onProgress?: (progress: UpdateProgressPayload) => void,
  ): Promise<void>;
}
/** ダウンロード URL が `https:` かつ許可ホストのみを指すことを検証する */
export declare function validateReleaseDownloadUrl(
  rawUrl: string,
  allowedHosts?: ReadonlySet<string>,
): string | null;
/** SemVer 2.0 形式タグ文字列をパースする */
export declare function parseSemverTag(tag: string): ParsedSemver | null;
/** 2 つのリリースタグを SemVer 優先・公開日時フォールバックで比較する */
export declare function compareReleaseSemver(
  tagA: string,
  tagB: string,
  publishedAtA?: string,
  publishedAtB?: string,
): number;
/** 現在バージョンと候補バージョンを比較し、同一メジャー更新・メジャー引き上げ・対象外を分類する */
export declare function classifyVersionUpgrade(
  currentVersion: string,
  candidateVersion: string,
): UpdateScope | null;
/** GitHub Releases 一覧 JSON から同一メジャー優先・メジャー引き上げ別エンドポイントを解決する */
export declare function selectUpdateEndpointsFromReleases(
  rawReleases: unknown,
  channel: UpdateChannel,
  currentVersion: string,
  allowedHosts?: ReadonlySet<string>,
): SelectedUpdateEndpoints;
/** バイト数を人間向けの表記（B / KB / MB）へ整形する */
export declare function formatByteSize(bytes: number): string;
/**
 * 世代番号で非同期競合を排除し、候補バージョン照合付きで適用を行う自動更新コントローラを生成する
 *
 * @deprecated 後継の `aquarim` (`createUpdateController`) へ移行してください。
 */
export declare function createUpdateController(
  options: CreateUpdateControllerOptions,
): UpdateController;
