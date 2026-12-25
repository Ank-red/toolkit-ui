const INTERNAL_COMMIT_PATTERN =
  /^(?:dev|chore|ci|test|build)(?:\([^)]*\))?!?\s*[:：]/i;
export const CHANGELOG_CATEGORY_META = {
  add: {
    category: "add",
    label: "新機能・追加",
    icon: "add_circle",
    tone: "primary",
    order: 0,
  },
  change: {
    category: "change",
    label: "変更・改善",
    icon: "published_with_changes",
    tone: "secondary",
    order: 1,
  },
  fix: {
    category: "fix",
    label: "不具合修正",
    icon: "bug_report",
    tone: "tertiary",
    order: 2,
  },
  remove: {
    category: "remove",
    label: "削除・廃止",
    icon: "remove_circle",
    tone: "error",
    order: 3,
  },
  dev: {
    category: "dev",
    label: "内部改善",
    icon: "construction",
    tone: "neutral",
    order: 4,
  },
  other: {
    category: "other",
    label: "その他",
    icon: "notes",
    tone: "neutral",
    order: 5,
  },
};
export const DEFAULT_CHANGELOG_CATEGORY_ORDER = [
  "add",
  "change",
  "fix",
  "remove",
  "dev",
  "other",
];
const PREFIX_PATTERN = /^\s*(add|change|fix|remove|dev)\s*:\s*/i;
export function classifyChangelogCommit(message) {
  const match = PREFIX_PATTERN.exec(message);
  if (!match?.[1]) {
    return "other";
  }
  const normalized = match[1].toLowerCase();
  switch (normalized) {
    case "add":
    case "change":
    case "fix":
    case "remove":
    case "dev":
      return normalized;
    default:
      return "other";
  }
}
export function stripChangelogPrefix(message) {
  const firstLine = message.split(/\r?\n/, 1)[0] ?? "";
  return firstLine.replace(PREFIX_PATTERN, "").trim();
}
export function parseChangelogEntry(commit) {
  return {
    commit,
    category: classifyChangelogCommit(commit.message),
    summary: stripChangelogPrefix(commit.message),
  };
}
export function groupChangelogCommits(commits, options = {}) {
  const includeDev = options.includeDev ?? true;
  const includeOther = options.includeOther ?? true;
  const order = options.categoryOrder ?? DEFAULT_CHANGELOG_CATEGORY_ORDER;
  const buckets = new Map();
  for (const commit of commits) {
    const entry = parseChangelogEntry(commit);
    if (!includeDev && entry.category === "dev") {
      continue;
    }
    if (!includeOther && entry.category === "other") {
      continue;
    }
    const existing = buckets.get(entry.category);
    if (existing) {
      existing.push(entry);
    } else {
      buckets.set(entry.category, [entry]);
    }
  }
  const groups = [];
  for (const category of order) {
    const entries = buckets.get(category);
    if (!entries || entries.length === 0) {
      continue;
    }
    groups.push({
      category,
      meta: CHANGELOG_CATEGORY_META[category],
      entries,
    });
    buckets.delete(category);
  }
  for (const [category, entries] of buckets) {
    if (entries.length === 0) {
      continue;
    }
    groups.push({
      category,
      meta: CHANGELOG_CATEGORY_META[category],
      entries,
    });
  }
  return groups;
}
export function buildAboutChangelogReleases(rawReleases) {
  const result = [];
  for (const rel of rawReleases) {
    const rawVersion = (rel.version ?? "").trim();
    if (!rawVersion) continue;
    const version = /^\d+\.\d+\.\d+/.test(rawVersion)
      ? `v${rawVersion}`
      : rawVersion;
    const commits = [];
    for (const item of rel.commits ?? []) {
      const message = (
        typeof item === "string" ? item : (item.message ?? item.subject ?? "")
      ).trim();
      if (
        !message ||
        INTERNAL_COMMIT_PATTERN.test(message) ||
        /^temp$/i.test(message)
      ) {
        continue;
      }
      commits.push({ message });
    }
    if (commits.length === 0) continue;
    result.push({
      version,
      ...(rel.date ? { date: rel.date } : {}),
      commits,
    });
  }
  return result;
}
