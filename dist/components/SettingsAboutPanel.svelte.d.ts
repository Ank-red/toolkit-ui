import type { Component } from "svelte";
import type { SettingsAboutPanelProps } from "../core/svelteComponentProps.js";

export type { SettingsAboutPanelProps };

/** アプリ名・バージョン・ライセンス・変更履歴を表示する共通ソフトウェア情報パネル */
declare const SettingsAboutPanel: Component<SettingsAboutPanelProps>;
export default SettingsAboutPanel;
