import type { Component, Snippet } from "svelte";
import type { TitlebarOptions } from "../core/types.js";

/** BarTitle コンポーネントが受け取る Props */
export interface BarTitleProps extends TitlebarOptions {
  readonly leading?: Snippet;
  readonly center?: Snippet;
  readonly trailing?: Snippet;
}

declare const BarTitle: Component<BarTitleProps>;
export default BarTitle;
