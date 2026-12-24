const EDITABLE_TAG_NAMES = new Set(["INPUT", "TEXTAREA", "SELECT"]);
export function isEditableTarget(target) {
  if (!target || typeof target !== "object") {
    return false;
  }
  const candidate = target;
  if (
    typeof candidate.tagName === "string" &&
    EDITABLE_TAG_NAMES.has(candidate.tagName.toUpperCase())
  ) {
    return true;
  }
  if (candidate.isContentEditable === true) {
    return true;
  }
  if (typeof candidate.getAttribute === "function") {
    const attr = candidate.getAttribute("contenteditable");
    if (attr !== null && attr.toLowerCase() !== "false") {
      return true;
    }
  }
  if (typeof candidate.closest === "function") {
    return Boolean(
      candidate.closest('[contenteditable]:not([contenteditable="false"])'),
    );
  }
  return false;
}
