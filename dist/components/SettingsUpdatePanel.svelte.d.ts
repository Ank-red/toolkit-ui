import type { Component } from "svelte";
import type { SettingsUpdatePanelProps } from "../core/svelteComponentProps.js";

export type { SettingsUpdatePanelProps };

/** [非推奨: aquarim/svelte の UpdatePanel へ移行してください] 安定版・プレリリース版・LTS 版の 3 チャンネルに対応した共通ソフトウェア更新パネル */
declare const SettingsUpdatePanel: Component<SettingsUpdatePanelProps>;
export default SettingsUpdatePanel;
