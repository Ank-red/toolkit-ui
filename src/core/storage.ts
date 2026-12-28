/** 安全な `localStorage` 読み書きヘルパー（ストレージ非対応・容量超過時の例外吸収・プロトタイプ汚染遮断） */

const FORBIDDEN_JSON_KEYS: ReadonlySet<string> = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);

function hasForbiddenObjectKeys(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenObjectKeys(item));
  }
  const record = value as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (FORBIDDEN_JSON_KEYS.has(key) || hasForbiddenObjectKeys(record[key])) {
      return true;
    }
  }
  return false;
}

/** `localStorage` から文字列値を安全に読み込む */
export function readStorageString(key: string, fallback: string): string;
export function readStorageString(key: string): string | null;
export function readStorageString(
  key: string,
  fallback: string | null = null,
): string | null {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : saved;
  } catch {
    return fallback;
  }
}

/** `localStorage` へ文字列値を安全に書き込む */
export function writeStorageString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ストレージ利用不可・容量超過時は無視
  }
}

/** `localStorage` から指定キーを安全に削除する */
export function removeStorageItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ストレージ利用不可時は無視
  }
}

/** `localStorage` から真偽値を安全に読み込む */
export function readStorageBoolean(key: string, fallback: boolean): boolean {
  const saved = readStorageString(key);
  if (saved === null) return fallback;
  return saved === "true";
}

/** `localStorage` へ真偽値を安全に書き込む */
export function writeStorageBoolean(key: string, value: boolean): void {
  writeStorageString(key, String(value));
}

/** `localStorage` から JSON 値を安全に読み込み、プロトタイプ汚染キー遮断と任意型ガード検証を行う */
export function readStorageJson<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): T {
  const raw = readStorageString(key);
  if (raw === null) {
    return fallback;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (hasForbiddenObjectKeys(parsed)) {
      return fallback;
    }
    if (validate) {
      return validate(parsed) ? parsed : fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

/** `localStorage` へ JSON シリアライズ可能な値を安全に書き込む */
export function writeStorageJson(key: string, value: unknown): void {
  try {
    writeStorageString(key, JSON.stringify(value));
  } catch {
    // 循環参照・ストレージ利用不可時は無視
  }
}
