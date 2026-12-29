export const DIALOG_MOBILE_BREAKPOINT_PX = 760;
export function resolveDialogClosedBy(dismissible) {
  return dismissible ? "any" : "none";
}
export function isPointerOutsideDialogRect(clientX, clientY, rect) {
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  );
}
export function supportsNativeDialogClosedBy(proto) {
  if (proto !== undefined) {
    return proto !== null && "closedBy" in proto;
  }
  return (
    typeof HTMLDialogElement !== "undefined" &&
    "closedBy" in HTMLDialogElement.prototype
  );
}
