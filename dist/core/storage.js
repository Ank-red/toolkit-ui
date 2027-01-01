const FORBIDDEN_JSON_KEYS = new Set(["__proto__", "constructor", "prototype"]);
function hasForbiddenObjectKeys(value) {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenObjectKeys(item));
  }
  const record = value;
  for (const key of Object.keys(record)) {
    if (FORBIDDEN_JSON_KEYS.has(key) || hasForbiddenObjectKeys(record[key])) {
      return true;
    }
  }
  return false;
}
export function readStorageString(key, fallback = null) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : saved;
  } catch {
    return fallback;
  }
}
export function writeStorageString(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
export function removeStorageItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {}
}
export function readStorageBoolean(key, fallback) {
  const saved = readStorageString(key);
  if (saved === null) return fallback;
  return saved === "true";
}
export function writeStorageBoolean(key, value) {
  writeStorageString(key, String(value));
}
export function readStorageJson(key, fallback, validate) {
  const raw = readStorageString(key);
  if (raw === null) {
    return fallback;
  }
  try {
    const parsed = JSON.parse(raw);
    if (hasForbiddenObjectKeys(parsed)) {
      return fallback;
    }
    if (validate) {
      return validate(parsed) ? parsed : fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}
export function writeStorageJson(key, value) {
  try {
    writeStorageString(key, JSON.stringify(value));
  } catch {}
}
