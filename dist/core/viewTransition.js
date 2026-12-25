import { flushSync } from "svelte";
export function runViewTransition(update, options) {
  const doc = typeof document === "undefined" ? undefined : document;
  const prefersReducedMotion =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (
    !doc ||
    typeof doc.startViewTransition !== "function" ||
    prefersReducedMotion ||
    options?.reduceMotion
  ) {
    update();
    return;
  }
  doc.startViewTransition(() => {
    update();
    flushSync();
  });
}
