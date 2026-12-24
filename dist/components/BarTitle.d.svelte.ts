import type { Component } from "svelte";
import type { BarTitleProps } from "../core/svelteComponentProps.js";

export type { BarTitleProps };

/** Tauri / PWA Window Controls Overlay / 通常ブラウザ対応の汎用アプリタイトルバー */
declare const BarTitle: Component<BarTitleProps>;
export default BarTitle;
