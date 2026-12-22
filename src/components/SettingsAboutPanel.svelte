<script lang="ts">
  import type { Snippet } from "svelte";
  import { groupChangelogCommits } from "../core/changelogGroup.ts";
  import { sanitizeExternalUrl } from "../core/settingsDialog.ts";
  import {
    formatVersionLabel,
    resolveToneChipClass,
  } from "../core/titlebarLayout.ts";
  import type {
    SettingsChangelogRelease,
    SettingsLicenseItem,
  } from "../core/types.ts";

  interface Props {
    appName: string;
    version: string;
    description?: string;
    license?: string;
    licenseUrl?: string;
    author?: string;
    authorUrl?: string;
    repositoryUrl?: string;
    repositoryLabel?: string;
    icon?: string;
    iconSrc?: string;
    iconAlt?: string;
    licenses?: readonly SettingsLicenseItem[];
    changelog?: readonly SettingsChangelogRelease[];
    includeDevCommits?: boolean;
    updateSection?: Snippet;
  }

  let {
    appName,
    version,
    description = "",
    license = "",
    licenseUrl = "",
    author = "",
    authorUrl = "",
    repositoryUrl = "",
    repositoryLabel = "リポジトリ",
    icon = "",
    iconSrc = "",
    iconAlt = "",
    licenses = [],
    changelog = [],
    includeDevCommits = false,
    updateSection = undefined,
  }: Props = $props();

  const versionLabel = $derived(formatVersionLabel(version));
  const safeLicenseUrl = $derived(sanitizeExternalUrl(licenseUrl));
  const safeAuthorUrl = $derived(sanitizeExternalUrl(authorUrl));
  const safeRepositoryUrl = $derived(sanitizeExternalUrl(repositoryUrl));
  const groupedReleases = $derived(
    changelog.map((release) => ({
      versionLabel: formatVersionLabel(release.version) || release.version,
      date: release.date ?? "",
      groups: groupChangelogCommits(release.commits, {
        includeDev: includeDevCommits,
      }),
    })),
  );
  const normalizedLicenses = $derived(
    licenses.map((item) => ({
      name: item.name,
      license: item.license,
      versionLabel: item.version ? formatVersionLabel(item.version) : "",
      copyright: item.copyright ?? "",
      safeUrl: sanitizeExternalUrl(item.url),
    })),
  );
</script>

<article class="ank-about">
  <header class="ank-about-hero">
    {#if iconSrc}
      <img
        src={iconSrc}
        alt={iconAlt}
        class="ank-about-icon-img circle"
        width="48"
        height="48"
      />
    {:else if icon}
      <span class="ank-about-icon primary-container" aria-hidden="true">
        <i>{icon}</i>
      </span>
    {/if}

    <span class="ank-about-heading">
      <span class="ank-about-title-row">
        <strong class="ank-about-name">{appName}</strong>
        {#if versionLabel}
          <code class="ank-about-version chip border tiny no-margin">
            {versionLabel}
          </code>
        {/if}
      </span>
      {#if description}
        <p class="ank-about-description">{description}</p>
      {/if}
    </span>
  </header>

  {#if updateSection}
    <section class="ank-about-section" aria-label="アップデート">
      {@render updateSection()}
    </section>
  {/if}

  {#if license || author || safeRepositoryUrl}
    <dl class="ank-about-meta">
      {#if license}
        <dt>ライセンス</dt>
        <dd>
          {#if safeLicenseUrl}
            <a
              href={safeLicenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="link"
            >
              {license}
            </a>
          {:else}
            {license}
          {/if}
        </dd>
      {/if}

      {#if author}
        <dt>開発・著者</dt>
        <dd>
          {#if safeAuthorUrl}
            <a
              href={safeAuthorUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="link"
            >
              {author}
            </a>
          {:else}
            {author}
          {/if}
        </dd>
      {/if}

      {#if safeRepositoryUrl}
        <dt>ソースコード</dt>
        <dd>
          <a
            href={safeRepositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="link"
          >
            {repositoryLabel}
          </a>
        </dd>
      {/if}
    </dl>
  {/if}

  {#if groupedReleases.length > 0}
    <section class="ank-about-section" aria-label="変更履歴">
      <h4 class="ank-about-section-title">変更履歴</h4>
      {#each groupedReleases as release, idx (`${release.versionLabel}-${idx}`)}
        <details class="ank-about-release" open={idx === 0}>
          <summary class="ank-about-release-summary">
            <code class="ank-about-version">{release.versionLabel}</code>
            {#if release.date}
              <span class="ank-about-date">{release.date}</span>
            {/if}
          </summary>

          {#if release.groups.length > 0}
            <div class="ank-about-groups">
              {#each release.groups as group (group.category)}
                <section class="ank-about-group">
                  <span
                    class={`chip tiny no-margin ank-about-group-chip ${resolveToneChipClass(group.meta.tone)}`}
                  >
                    <i class="tiny" aria-hidden="true">{group.meta.icon}</i>
                    <span>{group.meta.label}</span>
                  </span>
                  <ul class="ank-about-list">
                    {#each group.entries as entry, entryIdx (`${group.category}-${entryIdx}`)}
                      <li>{entry.summary || entry.commit.message}</li>
                    {/each}
                  </ul>
                </section>
              {/each}
            </div>
          {:else}
            <p class="ank-about-muted">表示対象の変更項目はありません。</p>
          {/if}
        </details>
      {/each}
    </section>
  {/if}

  {#if normalizedLicenses.length > 0}
    <section class="ank-about-section" aria-label="ライセンス表記">
      <h4 class="ank-about-section-title">ライセンス表記</h4>
      <ul class="ank-about-licenses">
        {#each normalizedLicenses as item, idx (`${item.name}-${idx}`)}
          <li class="ank-about-license-item">
            <span class="ank-about-license-head">
              {#if item.safeUrl}
                <a
                  href={item.safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link bold"
                >
                  {item.name}
                </a>
              {:else}
                <strong>{item.name}</strong>
              {/if}
              {#if item.versionLabel}
                <code class="ank-about-version ank-about-muted">
                  {item.versionLabel}
                </code>
              {/if}
              <span class="chip border tiny no-margin">{item.license}</span>
            </span>
            {#if item.copyright}
              <span class="ank-about-copyright">{item.copyright}</span>
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}
</article>

<style>
  .ank-about {
    background: transparent;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    margin: 0;
    padding: 0;
  }

  .ank-about-hero {
    align-items: center;
    display: flex;
    gap: 0.875rem;
  }

  .ank-about-icon,
  .ank-about-icon-img {
    align-items: center;
    block-size: 3rem;
    border-radius: 0.75rem;
    display: inline-flex;
    flex-shrink: 0;
    inline-size: 3rem;
    justify-content: center;
    object-fit: cover;
  }

  .ank-about-heading {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 0.25rem;
    min-inline-size: 0;
  }

  .ank-about-title-row {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .ank-about-name {
    font-size: 1.15rem;
    line-height: 1.3;
  }

  .ank-about-version {
    font-family: var(
      --font-mono,
      ui-monospace,
      SFMono-Regular,
      Menlo,
      Consolas,
      monospace
    );
    font-variant-numeric: tabular-nums;
  }

  .ank-about-description {
    color: var(--on-surface-variant);
    font-size: 0.9rem;
    line-height: 1.5;
    margin: 0;
  }

  .ank-about-meta {
    border-block: 1px solid var(--outline-variant);
    display: grid;
    gap: 0.5rem 1rem;
    grid-template-columns: max-content minmax(0, 1fr);
    margin: 0;
    padding-block: 0.875rem;
  }

  .ank-about-meta dt {
    color: var(--on-surface-variant);
    font-size: 0.85rem;
  }

  .ank-about-meta dd {
    font-size: 0.9rem;
    margin: 0;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  .ank-about-section {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  .ank-about-section-title {
    font-size: 0.95rem;
    font-weight: 600;
    line-height: 1.3;
    margin: 0;
  }

  .ank-about-release {
    border: 1px solid var(--outline-variant);
    border-radius: 0.75rem;
    padding: 0.625rem 0.875rem;
  }

  .ank-about-release-summary {
    align-items: center;
    cursor: pointer;
    display: flex;
    gap: 0.625rem;
    list-style: none;
  }

  .ank-about-date {
    color: var(--on-surface-variant);
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }

  .ank-about-groups {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-block-start: 0.75rem;
  }

  .ank-about-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .ank-about-group-chip {
    align-self: flex-start;
  }

  .ank-about-list {
    font-size: 0.875rem;
    line-height: 1.5;
    margin: 0;
    padding-inline-start: 1.25rem;
  }

  .ank-about-licenses {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .ank-about-license-item {
    border: 1px solid var(--outline-variant);
    border-radius: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.625rem 0.875rem;
  }

  .ank-about-license-head {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    font-size: 0.875rem;
  }

  .ank-about-copyright {
    color: var(--on-surface-variant);
    font-size: 0.78rem;
  }

  .ank-about-muted {
    color: var(--on-surface-variant);
    font-size: 0.85rem;
    margin: 0;
  }
</style>
