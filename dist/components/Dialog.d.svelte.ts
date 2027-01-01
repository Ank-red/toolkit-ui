import type { Component } from "svelte";
import type { DialogProps } from "../core/svelteComponentProps.js";

export type { DialogProps };

/** [非推奨: aquarim/svelte の Dialog へ移行してください] 背景クリック閉じ・Escape 制御・サイズ切替・狭幅全画面化を備えた汎用モーダルダイアログ */
declare const Dialog: Component<DialogProps>;
export default Dialog;
