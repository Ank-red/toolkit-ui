import { flushSync } from "svelte";
import { runViewTransition as runCoreViewTransition } from "./core/viewTransition.js";
export { default as BarTitle } from "./components/BarTitle.svelte";
export { default as FieldDropdown } from "./components/FieldDropdown.svelte";
export { default as SettingsAboutPanel } from "./components/SettingsAboutPanel.svelte";
export { default as SettingsDialog } from "./components/SettingsDialog.svelte";
export { default as SettingsUpdatePanel } from "./components/SettingsUpdatePanel.svelte";
export { TitlebarState } from "./states/titlebarState.svelte.js";
export function runViewTransition(update, options) {
  runCoreViewTransition(update, {
    ...options,
    onFlush: options?.onFlush ?? flushSync,
  });
}
