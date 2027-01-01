import { readStorageString, writeStorageString } from "./storage.js";
export const UPDATE_CHANNEL_OPTIONS = [
  { value: "stable", label: "安定版" },
  { value: "pre-release", label: "プレリリース版" },
  { value: "lts", label: "LTS 版" },
];
export function isValidUpdateChannel(value) {
  return value === "stable" || value === "pre-release" || value === "lts";
}
export const ALLOWED_RELEASE_DOWNLOAD_HOSTS = new Set([
  "github.com",
  "objects.githubusercontent.com",
  "release-assets.githubusercontent.com",
]);
export function validateReleaseDownloadUrl(
  rawUrl,
  allowedHosts = ALLOWED_RELEASE_DOWNLOAD_HOSTS,
) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  let parsed;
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
export function parseSemverTag(tag) {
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
function comparePrereleaseSegments(preA, preB) {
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
export function compareReleaseSemver(tagA, tagB, publishedAtA, publishedAtB) {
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
export function classifyVersionUpgrade(currentVersion, candidateVersion) {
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
function toValidReleaseCandidate(item, channel, allowedHosts) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return null;
  const rel = item;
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
function detectLtsEolStatus(candidates, channel, currentVersion) {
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
export function selectUpdateEndpointsFromReleases(
  rawReleases,
  channel,
  currentVersion,
  allowedHosts = ALLOWED_RELEASE_DOWNLOAD_HOSTS,
) {
  const empty = {
    sameMajorEndpoint: null,
    sameMajorTag: null,
    majorUpgradeEndpoint: null,
    majorUpgradeTag: null,
    hasAnyChannelRelease: false,
    isLtsEol: false,
  };
  if (!Array.isArray(rawReleases)) return empty;
  const candidates = [];
  for (const item of rawReleases) {
    const candidate = toValidReleaseCandidate(item, channel, allowedHosts);
    if (candidate) candidates.push(candidate);
  }
  if (candidates.length === 0) return empty;
  candidates.sort((a, b) =>
    compareReleaseSemver(b.tagName, a.tagName, b.publishedAt, a.publishedAt),
  );
  const isLtsEol = detectLtsEolStatus(candidates, channel, currentVersion);
  let sameMajorEndpoint = null;
  let sameMajorTag = null;
  let majorUpgradeEndpoint = null;
  let majorUpgradeTag = null;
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
export function formatByteSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function isHttp404Error(err) {
  if (err && typeof err === "object" && "status" in err && err.status === 404) {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err);
  return /\bHTTP\s*404\b|\bstatus(?:\s+code)?\s*[:=]?\s*404\b|\b404\s+Not\s+Found\b/i.test(
    msg,
  );
}
async function queryUpdateCandidate(options, endpoint, expectedScope) {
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
async function resolveUpdateEndpointPlan(params) {
  const { options, fetchImpl, allowedHosts, channel } = params;
  try {
    const res = await fetchImpl(options.releasesApiUrl, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (res.ok) {
      const releases = await res.json();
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
async function fetchCandidatesForPlan(params) {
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
  let sameMajor = null;
  let majorUpgrade = null;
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
function createChannelStorageAccessors(options) {
  const readStoredChannel = () => {
    if (options.storage) {
      try {
        return options.storage.getItem(options.channelStorageKey);
      } catch {
        return null;
      }
    }
    return readStorageString(options.channelStorageKey);
  };
  const writeStoredChannel = (channel) => {
    if (options.storage) {
      try {
        options.storage.setItem(options.channelStorageKey, channel);
      } catch {}
      return;
    }
    writeStorageString(options.channelStorageKey, channel);
  };
  const getChannel = () => {
    const saved = readStoredChannel();
    if (isValidUpdateChannel(saved)) {
      return saved;
    }
    return options.appVersion.includes("-") ? "pre-release" : "stable";
  };
  return { getChannel, writeStoredChannel };
}
export function createUpdateController(options) {
  const allowedHosts =
    options.allowedDownloadHosts ?? ALLOWED_RELEASE_DOWNLOAD_HOSTS;
  const fetchImpl = options.fetchFn ?? globalThis.fetch;
  const { getChannel, writeStoredChannel } =
    createChannelStorageAccessors(options);
  let checkGeneration = 0;
  let installing = false;
  let pendingSameMajor = null;
  let pendingMajorUpgrade = null;
  let lastCheckNotice = "";
  const setChannel = (channel) => {
    checkGeneration += 1;
    writeStoredChannel(channel);
    pendingSameMajor = null;
    pendingMajorUpgrade = null;
    lastCheckNotice = "";
  };
  const check = async (channel = getChannel(), checkOpts = {}) => {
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
    const staleOutcome = () => ({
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
  const install = async (scope = "same-major", onProgress) => {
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
