export const SETTINGS_DIALOG_BREAKPOINT_PX = 760;
const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["https:", "http:", "mailto:"]);
export function resolveActiveSettingsCategory(categories, activeCategoryId) {
  if (categories.length === 0) {
    return null;
  }
  if (activeCategoryId) {
    const matched = categories.find((item) => item.id === activeCategoryId);
    if (matched) {
      return matched;
    }
  }
  return categories[0] ?? null;
}
export function sanitizeExternalUrl(url) {
  const trimmed = url?.trim();
  if (!trimmed) {
    return;
  }
  try {
    const parsed = new URL(trimmed);
    return ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)
      ? parsed.toString()
      : undefined;
  } catch {
    return;
  }
}
