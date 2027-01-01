/**
 * Tauri 非依存のヘッドレス自動更新コントローラ・SemVer 選定ユーティリティ (`@ankred/toolkit-ui/updater`)
 *
 * `@tauri-apps/*` への静的依存を持たず、バックエンド IPC 呼び出しはコールバック注入で受け取る。
 * チャンネル高速切替時の非同期競合は世代番号で破棄し、承認済み `expectedVersion` をそのままインストール層へ渡す。
 */

import { readStorageString, writeStorageString } from "./storage.ts";

/** 更新チャンネル種別（安定版・プレリリース版・LTS 保守版） */
export type UpdateChannel = "stable" | "pre-release" | "lts";

/** 更新チャンネル選択肢の表示定義 */
export interface UpdateChannelOption {
  readonly value: UpdateChannel;
  readonly label: string;
}

/** 公開デスクトップアプリ標準の 3 更新チャンネル選択肢 */
export const UPDATE_CHANNEL_OPTIONS: readonly UpdateChannelOption[] = [
  { value: "stable", label: "安定版" },
  { value: "pre-release", label: "プレリリース版" },
  { value: "lts", label: "LTS 版" },
];

/** 入力値が有効な `UpdateChannel` かどうかを判定する型ガード */
export function isValidUpdateChannel(value: unknown): value is UpdateChannel {
  return value === "stable" || value === "pre-release" || value === "lts";
}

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
export const ALLOWED_RELEASE_DOWNLOAD_HOSTS: ReadonlySet<string> = new Set([
  "github.com",
  "objects.githubusercontent.com",
  "release-assets.githubusercontent.com",
]);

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
  }) => Promise<{ readonly shouldRelaunch: boolean }>;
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
    options?: { readonly throwOnError?: boolean },
  ): Promise<UpdateCheckOutcome>;
  install(
    scope?: UpdateScope,
    onProgress?: (progress: UpdateProgressPayload) => void,
  ): Promise<void>;
}

interface GitHubReleaseCandidate {
  tag_name?: unknown;
  draft?: unknown;
  prerelease?: unknown;
  published_at?: unknown;
  assets?: { name?: unknown; browser_download_url?: unknown }[];
}

/** ダウンロード URL が `https:` かつ許可ホストのみを指すことを検証する */
export function validateReleaseDownloadUrl(
  rawUrl: string,
  allowedHosts: ReadonlySet<string> = ALLOWED_RELEASE_DOWNLOAD_HOSTS,
): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password || parsed.port) return null;
  if (!allowedHosts.has(parsed.hostname.toLowerCase())) {
    return null;
  }
  return parsed.toString();
}

/** SemVer 2.0 形式タグ文字列をパースする */
export function parseSemverTag(tag: string): ParsedSemver | null {
  const cleaned = tag.trim().replace(/^v/i, "").split("+")[0] ?? "";
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(cleaned);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split(".") : [],
  };
}

function comparePrereleaseSegments(
  preA: readonly string[],
  preB: readonly string[],
): number {
  const aHasPre = preA.length > 0;
  const bHasPre = preB.length > 0;
  if (!aHasPre && bHasPre) return 1;
  if (aHasPre && !bHasPre) return -1;

  const len = Math.max(preA.length, preB.length);
  for (let i = 0; i < len; i += 1) {
    const idA = preA[i];
    const idB = preB[i];
    if (idA === undefined) return -1;
    if (idB === undefined) return 1;
    if (idA === idB) continue;

    const aIsNum = /^\d+$/.test(idA);
    const bIsNum = /^\d+$/.test(idB);
    if (aIsNum && bIsNum) return Number(idA) - Number(idB);
    if (aIsNum !== bIsNum) return aIsNum ? -1 : 1;
    return idA < idB ? -1 : 1;
  }
  return 0;
}

/** 2 つのリリースタグを SemVer 優先・公開日時フォールバックで比較する */
export function compareReleaseSemver(
  tagA: string,
  tagB: string,
  publishedAtA?: string,
  publishedAtB?: string,
): number {
  const semA = parseSemverTag(tagA);
  const semB = parseSemverTag(tagB);

  if (semA && semB) {
    if (semA.major !== semB.major) return semA.major - semB.major;
    if (semA.minor !== semB.minor) return semA.minor - semB.minor;
    if (semA.patch !== semB.patch) return semA.patch - semB.patch;
    const preDiff = comparePrereleaseSegments(semA.prerelease, semB.prerelease);
    if (preDiff !== 0) return preDiff;
  }

  const timeA = publishedAtA ? Date.parse(publishedAtA) : Number.NaN;
  const timeB = publishedAtB ? Date.parse(publishedAtB) : Number.NaN;
  if (Number.isFinite(timeA) && Number.isFinite(timeB) && timeA !== timeB) {
    return timeA - timeB;
  }

  if (semA && !semB) return 1;
  if (!semA && semB) return -1;
  return 0;
}

/** 現在バージョンと候補バージョンを比較し、同一メジャー更新・メジャー引き上げ・対象外を分類する */
export function classifyVersionUpgrade(
  currentVersion: string,
  candidateVersion: string,
): UpdateScope | null {
  const cur = parseSemverTag(currentVersion);
  const cand = parseSemverTag(candidateVersion);
  if (!cur || !cand) return null;
  if (compareReleaseSemver(candidateVersion, currentVersion) <= 0) {
    return null;
  }
  if (cand.major === cur.major) return "same-major";
  if (cand.major > cur.major) return "major";
  return null;
}

function toValidReleaseCandidate(
  item: unknown,
  channel: UpdateChannel,
  allowedHosts: ReadonlySet<string>,
): {
  tagName: string;
  publishedAt: string;
  endpoint: string;
  isPrerelease: boolean;
} | null {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const rel = item as GitHubReleaseCandidate;
  if (rel.draft === true) return null;
  const isPrerelease = rel.prerelease === true;
  if ((channel === "stable" || channel === "lts") && isPrerelease) {
    return null;
  }

  const tagName = typeof rel.tag_name === "string" ? rel.tag_name.trim() : "";
  if (!tagName) return null;

  const assets = Array.isArray(rel.assets) ? rel.assets : [];
  const latestAsset = assets.find(
    (a) => a && typeof a === "object" && a.name === "latest.json",
  );
  const rawUrl =
    typeof latestAsset?.browser_download_url === "string"
      ? latestAsset.browser_download_url
      : "";
  const safeUrl = validateReleaseDownloadUrl(rawUrl, allowedHosts);
  if (!safeUrl) return null;

  return {
    tagName,
    publishedAt:
      typeof rel.published_at === "string" ? rel.published_at.trim() : "",
    endpoint: safeUrl,
    isPrerelease,
  };
}

function detectLtsEolStatus(
  candidates: ReadonlyArray<{
    readonly tagName: string;
    readonly isPrerelease: boolean;
  }>,
  channel: UpdateChannel,
  currentVersion: string,
): boolean {
  if (channel !== "lts") return false;
  const curSemver = parseSemverTag(currentVersion);
  if (!curSemver) return false;
  for (const cand of candidates) {
    if (cand.isPrerelease) continue;
    const sem = parseSemverTag(cand.tagName);
    if (sem && sem.major >= curSemver.major + 2) {
      return true;
    }
  }
  return false;
}

/** GitHub Releases 一覧 JSON から同一メジャー優先・メジャー引き上げ別エンドポイントを解決する */
export function selectUpdateEndpointsFromReleases(
  rawReleases: unknown,
  channel: UpdateChannel,
  currentVersion: string,
  allowedHosts: ReadonlySet<string> = ALLOWED_RELEASE_DOWNLOAD_HOSTS,
): SelectedUpdateEndpoints {
  const empty: SelectedUpdateEndpoints = {
    sameMajorEndpoint: null,
    sameMajorTag: null,
    majorUpgradeEndpoint: null,
    majorUpgradeTag: null,
    hasAnyChannelRelease: false,
    isLtsEol: false,
  };
  if (!Array.isArray(rawReleases)) return empty;

  const candidates: {
    tagName: string;
    publishedAt: string;
    endpoint: string;
    isPrerelease: boolean;
  }[] = [];
  for (const item of rawReleases) {
    const candidate = toValidReleaseCandidate(item, channel, allowedHosts);
    if (candidate) candidates.push(candidate);
  }

  if (candidates.length === 0) return empty;

  candidates.sort((a, b) =>
    compareReleaseSemver(b.tagName, a.tagName, b.publishedAt, a.publishedAt),
  );

  const isLtsEol = detectLtsEolStatus(candidates, channel, currentVersion);

  let sameMajorEndpoint: string | null = null;
  let sameMajorTag: string | null = null;
  let majorUpgradeEndpoint: string | null = null;
  let majorUpgradeTag: string | null = null;

  for (const cand of candidates) {
    const scope = classifyVersionUpgrade(currentVersion, cand.tagName);
    if (scope === "same-major" && !sameMajorEndpoint) {
      sameMajorEndpoint = cand.endpoint;
      sameMajorTag = cand.tagName;
    } else if (scope === "major" && !majorUpgradeEndpoint) {
      majorUpgradeEndpoint = cand.endpoint;
      majorUpgradeTag = cand.tagName;
    }
    if (sameMajorEndpoint && majorUpgradeEndpoint) break;
  }

  return {
    sameMajorEndpoint,
    sameMajorTag,
    majorUpgradeEndpoint,
    majorUpgradeTag,
    hasAnyChannelRelease: true,
    isLtsEol,
  };
}

/** バイト数を人間向けの表記（B / KB / MB）へ整形する */
export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isHttp404Error(err: unknown): boolean {
  if (
    err &&
    typeof err === "object" &&
    "status" in err &&
    (err as { status?: unknown }).status === 404
  ) {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err);
  return /\bHTTP\s*404\b|\bstatus(?:\s+code)?\s*[:=]?\s*404\b|\b404\s+Not\s+Found\b/i.test(
    msg,
  );
}

type UpdateEndpointPlan =
  | {
      readonly mode: "split";
      readonly selected: SelectedUpdateEndpoints;
      readonly notice: string;
    }
  | {
      readonly mode: "fallback-latest";
      readonly endpoint: string;
      readonly notice: string;
    };

async function queryUpdateCandidate(
  options: CreateUpdateControllerOptions,
  endpoint: string,
  expectedScope?: UpdateScope,
): Promise<AvailableUpdateCandidate | null> {
  const res = await options.checkEndpoint(endpoint);
  const baseVer = res.currentVersion || options.appVersion;
  if (!res.available || !res.version) return null;
  const scope = classifyVersionUpgrade(baseVer, res.version);
  if (!scope) return null;
  if (expectedScope && scope !== expectedScope) return null;
  return {
    version: res.version,
    body: res.body ?? "",
    date: res.date,
    endpoint,
    scope,
  };
}

async function resolveUpdateEndpointPlan(params: {
  options: CreateUpdateControllerOptions;
  fetchImpl: typeof fetch;
  allowedHosts: ReadonlySet<string>;
  channel: UpdateChannel;
}): Promise<UpdateEndpointPlan> {
  const { options, fetchImpl, allowedHosts, channel } = params;
  try {
    const res = await fetchImpl(options.releasesApiUrl, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (res.ok) {
      const releases: unknown = await res.json();
      const selected = selectUpdateEndpointsFromReleases(
        releases,
        channel,
        options.appVersion,
        allowedHosts,
      );
      let notice = "";
      if (selected.isLtsEol) {
        notice =
          "現在ご利用中のメジャー系統はサポート終了（EOL）となっています。最新の安定版メジャーバージョンへの移行をご検討ください。";
      } else if (
        !selected.hasAnyChannelRelease &&
        (channel === "stable" || channel === "lts")
      ) {
        notice =
          "現在、安定版リリースはまだ公開されていません。プレリリース版チャンネルから最新版を確認できます。";
      }
      return { mode: "split", selected, notice };
    }
    if (channel === "stable" && res.status === 403) {
      return {
        mode: "fallback-latest",
        endpoint: options.stableFallbackEndpoint,
        notice: "",
      };
    }
    throw new Error(
      `GitHub Releases API からの取得に失敗しました (HTTP ${res.status})`,
    );
  } catch (err) {
    if (channel === "stable" && err instanceof TypeError) {
      return {
        mode: "fallback-latest",
        endpoint: options.stableFallbackEndpoint,
        notice: "",
      };
    }
    throw err;
  }
}

async function fetchCandidatesForPlan(params: {
  options: CreateUpdateControllerOptions;
  plan: UpdateEndpointPlan;
  isStale: () => boolean;
}): Promise<{
  sameMajor: AvailableUpdateCandidate | null;
  majorUpgrade: AvailableUpdateCandidate | null;
  aborted: boolean;
}> {
  const { options, plan, isStale } = params;
  if (plan.mode === "fallback-latest") {
    const candidate = await queryUpdateCandidate(options, plan.endpoint);
    if (isStale())
      return { sameMajor: null, majorUpgrade: null, aborted: true };
    return {
      sameMajor: candidate?.scope === "same-major" ? candidate : null,
      majorUpgrade: candidate?.scope === "major" ? candidate : null,
      aborted: false,
    };
  }

  let sameMajor: AvailableUpdateCandidate | null = null;
  let majorUpgrade: AvailableUpdateCandidate | null = null;
  const { sameMajorEndpoint, majorUpgradeEndpoint } = plan.selected;

  if (sameMajorEndpoint) {
    sameMajor = await queryUpdateCandidate(
      options,
      sameMajorEndpoint,
      "same-major",
    );
    if (isStale())
      return { sameMajor: null, majorUpgrade: null, aborted: true };
  }
  if (majorUpgradeEndpoint) {
    try {
      majorUpgrade = await queryUpdateCandidate(
        options,
        majorUpgradeEndpoint,
        "major",
      );
      if (isStale()) {
        return { sameMajor: null, majorUpgrade: null, aborted: true };
      }
    } catch (majorErr) {
      if (isStale()) {
        return { sameMajor: null, majorUpgrade: null, aborted: true };
      }
      if (!sameMajor) throw majorErr;
    }
  }

  return { sameMajor, majorUpgrade, aborted: false };
}

function createChannelStorageAccessors(
  options: CreateUpdateControllerOptions,
): {
  getChannel: () => UpdateChannel;
  writeStoredChannel: (channel: UpdateChannel) => void;
} {
  const readStoredChannel = (): string | null => {
    if (options.storage) {
      try {
        return options.storage.getItem(options.channelStorageKey);
      } catch {
        return null;
      }
    }
    return readStorageString(options.channelStorageKey);
  };

  const writeStoredChannel = (channel: UpdateChannel): void => {
    if (options.storage) {
      try {
        options.storage.setItem(options.channelStorageKey, channel);
      } catch {
        // ストレージ利用不可時は無視
      }
      return;
    }
    writeStorageString(options.channelStorageKey, channel);
  };

  const getChannel = (): UpdateChannel => {
    const saved = readStoredChannel();
    if (isValidUpdateChannel(saved)) {
      return saved;
    }
    return options.appVersion.includes("-") ? "pre-release" : "stable";
  };

  return { getChannel, writeStoredChannel };
}

/**
 * 世代番号で非同期競合を排除し、候補バージョン照合付きで適用を行う自動更新コントローラを生成する
 *
 * @deprecated 後継の `aquarim` (`createUpdateController`) へ移行してください。
 */
export function createUpdateController(
  options: CreateUpdateControllerOptions,
): UpdateController {
  const allowedHosts =
    options.allowedDownloadHosts ?? ALLOWED_RELEASE_DOWNLOAD_HOSTS;
  const fetchImpl = options.fetchFn ?? globalThis.fetch;
  const { getChannel, writeStoredChannel } =
    createChannelStorageAccessors(options);

  let checkGeneration = 0;
  let installing = false;
  let pendingSameMajor: AvailableUpdateCandidate | null = null;
  let pendingMajorUpgrade: AvailableUpdateCandidate | null = null;
  let lastCheckNotice = "";

  const setChannel = (channel: UpdateChannel): void => {
    checkGeneration += 1;
    writeStoredChannel(channel);
    pendingSameMajor = null;
    pendingMajorUpgrade = null;
    lastCheckNotice = "";
  };

  const check = async (
    channel: UpdateChannel = getChannel(),
    checkOpts: { readonly throwOnError?: boolean } = {},
  ): Promise<UpdateCheckOutcome> => {
    const throwOnError = checkOpts.throwOnError === true;
    if (!options.isSupported()) {
      if (throwOnError) {
        throw new Error(
          "自動アップデートはデスクトップアプリ版でのみ利用できます",
        );
      }
      return { sameMajor: null, majorUpgrade: null, notice: "", stale: false };
    }

    const gen = ++checkGeneration;
    pendingSameMajor = null;
    pendingMajorUpgrade = null;
    lastCheckNotice = "";

    const staleOutcome = (): UpdateCheckOutcome => ({
      sameMajor: null,
      majorUpgrade: null,
      notice: "",
      stale: true,
    });

    try {
      const plan = await resolveUpdateEndpointPlan({
        options,
        fetchImpl,
        allowedHosts,
        channel,
      });
      if (gen !== checkGeneration) return staleOutcome();

      const resolved = await fetchCandidatesForPlan({
        options,
        plan,
        isStale: () => gen !== checkGeneration,
      });
      if (resolved.aborted || gen !== checkGeneration) return staleOutcome();

      pendingSameMajor = resolved.sameMajor;
      pendingMajorUpgrade = resolved.majorUpgrade;
      lastCheckNotice = plan.notice;
      const isLtsEol =
        plan.mode === "split" ? Boolean(plan.selected.isLtsEol) : false;
      return {
        sameMajor: resolved.sameMajor,
        majorUpgrade: resolved.majorUpgrade,
        notice: plan.notice,
        stale: false,
        isLtsEol,
      };
    } catch (err) {
      if (gen !== checkGeneration) return staleOutcome();
      pendingSameMajor = null;
      pendingMajorUpgrade = null;
      if (channel === "stable" && isHttp404Error(err)) {
        lastCheckNotice =
          "現在、安定版リリースはまだ公開されていません。プレリリース版チャンネルから最新版を確認できます。";
        return {
          sameMajor: null,
          majorUpgrade: null,
          notice: lastCheckNotice,
          stale: false,
        };
      }
      if (throwOnError) throw err;
      return { sameMajor: null, majorUpgrade: null, notice: "", stale: false };
    }
  };

  const install = async (
    scope: UpdateScope = "same-major",
    onProgress?: (progress: UpdateProgressPayload) => void,
  ): Promise<void> => {
    if (!options.isSupported()) {
      throw new Error(
        "自動アップデートはデスクトップアプリ版でのみ利用できます",
      );
    }
    if (installing) {
      throw new Error("現在アップデートのダウンロード・適用を実行中です");
    }

    installing = true;
    try {
      const hasPending =
        scope === "major"
          ? pendingMajorUpgrade !== null
          : pendingSameMajor !== null;
      if (!hasPending) {
        await check(getChannel(), { throwOnError: true });
      }
      if (scope === "major" && pendingSameMajor !== null) {
        throw new Error(
          "同じメジャーバージョンの更新が公開されています。先にそちらを適用してください",
        );
      }

      const target = scope === "major" ? pendingMajorUpgrade : pendingSameMajor;
      if (!target) {
        throw new Error("適用可能な新しいバージョンが見つかりませんでした");
      }

      const result = await options.installEndpoint({
        endpoint: target.endpoint,
        expectedVersion: target.version,
        ...(onProgress ? { onProgress } : {}),
      });
      if (result.shouldRelaunch && options.relaunchApp) {
        await options.relaunchApp();
      }
    } finally {
      installing = false;
    }
  };

  return {
    getChannel,
    setChannel,
    getLastCheckNotice: () => lastCheckNotice,
    isInstalling: () => installing,
    check,
    install,
  };
}
