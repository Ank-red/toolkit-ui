<!-- 公開 Tauri デスクトップアプリ共通の 3 チャンネル対応ソフトウェア更新パネル -->
<script lang="ts">
  import type { SettingsUpdatePanelProps } from "../core/svelteComponentProps.ts";
  import { formatVersionLabel } from "../core/titlebarLayout.ts";
  import { UPDATE_CHANNEL_OPTIONS } from "../core/updater.ts";

  let {
    currentVersion,
    channel,
    channels = UPDATE_CHANNEL_OPTIONS,
    isDesktop = true,
    isChecking = false,
    isUpdating = false,
    progressPercent = 0,
    progressDetail = "",
    availableUpdate = null,
    availableMajorUpdate = null,
    isLtsEol = false,
    errorMessage = "",
    statusMessage = "",
    unsupportedMessage = "自動更新はデスクトップ版アプリで利用できます。",
    onChannelChange = undefined,
    onCheck = undefined,
    onInstall = undefined,
  }: SettingsUpdatePanelProps = $props();

  const currentVersionLabel = $derived(formatVersionLabel(currentVersion));
  const clampedPercent = $derived(
    Math.max(0, Math.min(100, Math.round(progressPercent))),
  );
</script>

{#if isDesktop}
  <div class="ank-update-card fill round">
    <div class="ank-update-header">
      <strong class="ank-update-title">
        <i aria-hidden="true">system_update</i>
        <span>ソフトウェア更新</span>
      </strong>
      <div role="group" aria-label="更新チャンネル" class="ank-update-choices">
        {#each channels as opt (opt.value)}
          <button
            type="button"
            class={channel === opt.value ? "primary small" : "border small"}
            aria-pressed={channel === opt.value}
            disabled={isChecking || isUpdating}
            onclick={() => {
              if (channel !== opt.value) {
                onChannelChange?.(opt.value);
              }
            }}
          >
            <span>{opt.label}</span>
          </button>
        {/each}
        <button
          type="button"
          class="border small"
          disabled={isChecking || isUpdating}
          onclick={() => onCheck?.()}
        >
          <i aria-hidden="true">refresh</i>
          <span>{isChecking ? "確認中..." : "更新を確認"}</span>
        </button>
      </div>
    </div>

    {#if isLtsEol}
      <div class="tertiary-container padding round small-text">
        現在ご利用中のメジャー系統はサポート終了（EOL）となっています。最新の安定版メジャーバージョンへの移行をご検討ください。
      </div>
    {/if}

    {#if isChecking}
      <div class="ank-update-status small-text">
        <progress class="circle small"></progress>
        <span>最新リリースを確認しています...</span>
      </div>
    {:else if isUpdating}
      <div class="ank-update-download">
        <div class="ank-update-progress-row">
          <span class="small-text bold max">
            アップデートをダウンロード・適用しています...
          </span>
          <span class="small-text bold">{clampedPercent}%</span>
        </div>
        <progress value={clampedPercent} max="100"></progress>
        {#if progressDetail}
          <div class="small-text ank-update-muted">{progressDetail}</div>
        {/if}
      </div>
    {:else if availableUpdate}
      <div class="ank-update-header">
        <div>
          <div class="bold">
            新しいバージョン
            <span>{formatVersionLabel(availableUpdate.version)}</span>
            が利用可能です
          </div>
          {#if currentVersionLabel}
            <div class="small-text ank-update-muted">
              現在: <span>{currentVersionLabel}</span>
            </div>
          {/if}
        </div>
        <button
          type="button"
          class="primary small"
          onclick={() => onInstall?.("same-major")}
        >
          <i aria-hidden="true">download</i>
          <span>更新して再起動</span>
        </button>
      </div>
    {:else if errorMessage}
      <div class="error-container padding round small-text">{errorMessage}</div>
    {:else if statusMessage}
      <div class="ank-update-status small-text">
        <i class="primary-text" aria-hidden="true">check_circle</i>
        <span>{statusMessage}</span>
      </div>
    {:else}
      <div class="small-text ank-update-muted">
        「更新を確認」で最新リリースを確認できます。
      </div>
    {/if}

    {#if !isChecking && !isUpdating && availableMajorUpdate}
      <div class="ank-major-update-row round">
        <div class="bold small-text">
          大型アップデート
          <span>{formatVersionLabel(availableMajorUpdate.version)}</span>
          が利用可能です
        </div>
        <button
          type="button"
          class="small border"
          disabled={availableUpdate !== null}
          onclick={() => onInstall?.("major")}
        >
          <i aria-hidden="true">upgrade</i>
          <span>大型アップデートを適用</span>
        </button>
      </div>
    {/if}
  </div>
{:else}
  <div class="ank-update-card fill round">
    <strong class="ank-update-title">
      <i aria-hidden="true">desktop_windows</i>
      <span>デスクトップ版アプリ</span>
    </strong>
    <p class="small-text ank-update-muted no-margin">{unsupportedMessage}</p>
  </div>
{/if}

<style>
  .ank-major-update-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--outline-variant);
  }

  .ank-update-card {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    padding: 0.85rem 1rem;
  }

  .ank-update-choices {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }

  .ank-update-download {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .ank-update-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }

  .ank-update-muted {
    opacity: 0.76;
  }

  .ank-update-progress-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .ank-update-status {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }

  .ank-update-title {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
</style>
