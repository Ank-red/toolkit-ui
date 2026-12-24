import type { Component } from "svelte";
import type { SettingsDialogProps } from "../core/svelteComponentProps.js";

export type { SettingsDialogProps };

/** 単一 DOM 構造で PC 2 ペイン／モバイル 1 画面遷移を切り替える共通設定ダイアログ */
declare const SettingsDialog: Component<SettingsDialogProps>;
export default SettingsDialog;
