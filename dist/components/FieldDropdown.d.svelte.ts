import type { Component } from "svelte";
import type { FieldDropdownProps } from "../core/svelteComponentProps.js";

export type { FieldDropdownProps };

/** [非推奨: aquarim/svelte の Select へ移行してください] ダイアログ内クリップを回避するポータル対応の BeerCSS v5 カスタムドロップダウン */
declare const FieldDropdown: Component<FieldDropdownProps>;
export default FieldDropdown;
