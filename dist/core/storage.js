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
export function readStorageBoolean(key, fallback) {
  const saved = readStorageString(key);
  if (saved === null) return fallback;
  return saved === "true";
}
export function writeStorageBoolean(key, value) {
  writeStorageString(key, String(value));
}
