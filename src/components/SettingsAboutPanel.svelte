<script lang="ts">
  import { groupChangelogCommits } from "../core/changelogGroup.ts";
  import { sanitizeExternalUrl } from "../core/settingsDialog.ts";
  import type { SettingsAboutPanelProps } from "../core/svelteComponentProps.ts";
  import {
    formatVersionLabel,
    resolveToneChipClass,
  } from "../core/titlebarLayout.ts";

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
  }: SettingsAboutPanelProps = $props();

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
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    margin: 0;
    padding: 0;
    background: transparent;
    box-shadow: none;
  }

  .ank-about-hero {
    display: flex;
    align-items: center;
    gap: 0.875rem;
  }

  .ank-about-icon,
  .ank-about-icon-img {
    display: inline-flex;
    flex-shrink: 0;
    justify-content: center;
    align-items: center;
    inline-size: 3rem;
    block-size: 3rem;
    object-fit: cover;
    border-radius: 0.75rem;
  }

  .ank-about-heading {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 0.25rem;
    min-inline-size: 0;
  }

  .ank-about-title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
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
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--on-surface-variant);
  }

  .ank-about-meta {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: 0.5rem 1rem;
    margin: 0;
    padding-block: 0.875rem;
    border-block: 1px solid var(--outline-variant);
  }

  .ank-about-meta dt {
    font-size: 0.85rem;
    color: var(--on-surface-variant);
  }

  .ank-about-meta dd {
    min-inline-size: 0;
    margin: 0;
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }

  .ank-about-section {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  .ank-about-section-title {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .ank-about-release {
    padding: 0.625rem 0.875rem;
    border: 1px solid var(--outline-variant);
    border-radius: 0.75rem;
  }

  .ank-about-release-summary {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    list-style: none;
    cursor: pointer;
  }

  .ank-about-date {
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
    color: var(--on-surface-variant);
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
    margin: 0;
    padding-inline-start: 1.25rem;
    font-size: 0.875rem;
    line-height: 1.5;
  }

  .ank-about-licenses {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .ank-about-license-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.625rem 0.875rem;
    border: 1px solid var(--outline-variant);
    border-radius: 0.75rem;
  }

  .ank-about-license-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.875rem;
  }

  .ank-about-copyright {
    font-size: 0.78rem;
    color: var(--on-surface-variant);
  }

  .ank-about-muted {
    margin: 0;
    font-size: 0.85rem;
    color: var(--on-surface-variant);
  }
</style>
