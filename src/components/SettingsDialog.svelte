<script lang="ts">
  import { untrack, type Snippet } from "svelte";
  import { resolveActiveSettingsCategory } from "../core/settingsDialog.ts";
  import type {
    SettingsCategoryItem,
    SettingsMobileView,
  } from "../core/types.ts";

  interface Props {
    open?: boolean;
    categories: readonly SettingsCategoryItem[];
    activeCategoryId?: string;
    title?: string;
    onClose?: () => void;
    panel: Snippet<[SettingsCategoryItem]>;
    headerActions?: Snippet;
  }

  let {
    open = $bindable(false),
    categories,
    activeCategoryId = $bindable(""),
    title = "設定",
    onClose = undefined,
    panel,
    headerActions = undefined,
  }: Props = $props();

  const headingId = $props.id();
  const panelTitleId = `${headingId}-panel-title`;

  let dialogEl = $state<HTMLDialogElement | null>(null);
  let mobileStep = $state<SettingsMobileView>("categories");
  let wasOpen = false;

  const activeCategory = $derived(
    resolveActiveSettingsCategory(categories, activeCategoryId),
  );

  $effect(() => {
    const isOpen = open;
    const node = dialogEl;
    if (!node) {
      return;
    }

    if (isOpen && !wasOpen) {
      mobileStep = "categories";
      const resolved = untrack(() =>
        resolveActiveSettingsCategory(categories, activeCategoryId),
      );
      if (resolved && resolved.id !== untrack(() => activeCategoryId)) {
        activeCategoryId = resolved.id;
      }
    }
    wasOpen = isOpen;

    if (isOpen) {
      if (!node.open && typeof node.showModal === "function") {
        node.showModal();
      }
    } else if (node.open && typeof node.close === "function") {
      node.close();
    }
  });

  $effect(() => {
    if (!open) {
      return;
    }
    const resolved = resolveActiveSettingsCategory(
      categories,
      activeCategoryId,
    );
    if (resolved && resolved.id !== activeCategoryId) {
      activeCategoryId = resolved.id;
    }
  });

  function closeDialog(): void {
    mobileStep = "categories";
    if (!open) {
      return;
    }
    open = false;
    onClose?.();
  }

  function selectCategory(categoryId: string): void {
    activeCategoryId = categoryId;
    mobileStep = "detail";
  }

  function handleBackToCategories(): void {
    mobileStep = "categories";
  }

  function handleCancel(event: Event): void {
    event.preventDefault();
    closeDialog();
  }

  function handleNativeClose(): void {
    if (open) {
      closeDialog();
    } else {
      mobileStep = "categories";
    }
  }

  function handleBackdropClick(event: MouseEvent): void {
    if (event.target === dialogEl) {
      closeDialog();
    }
  }
</script>

<dialog
  bind:this={dialogEl}
  class="ank-settings-dialog"
  data-mobile-view={mobileStep}
  aria-labelledby={headingId}
  oncancel={handleCancel}
  onclose={handleNativeClose}
  onclick={handleBackdropClick}
>
  <header class="ank-settings-header surface-container-high">
    <button
      type="button"
      class="transparent circle small ank-settings-back"
      aria-label="カテゴリ一覧に戻る"
      title="戻る"
      onclick={handleBackToCategories}
    >
      <i aria-hidden="true">arrow_back</i>
    </button>

    <h2 id={headingId} class="ank-settings-title">{title}</h2>

    {#if headerActions}
      {@render headerActions()}
    {/if}

    <button
      type="button"
      class="transparent circle small ank-settings-close"
      aria-label="設定を閉じる"
      title="閉じる"
      onclick={closeDialog}
    >
      <i aria-hidden="true">close</i>
    </button>
  </header>

  <div class="ank-settings-body">
    <nav
      class="ank-settings-nav surface-container-low"
      aria-label="設定カテゴリ"
    >
      {#each categories as category (category.id)}
        <button
          type="button"
          class={[
            "transparent ank-settings-nav-item",
            { "is-active": activeCategory?.id === category.id },
          ]}
          aria-current={activeCategory?.id === category.id ? "page" : undefined}
          data-category-id={category.id}
          onclick={() => selectCategory(category.id)}
        >
          <i aria-hidden="true">{category.icon}</i>
          <span class="ank-settings-nav-text">
            <span class="ank-settings-nav-label">{category.label}</span>
            {#if category.description}
              <span class="ank-settings-nav-desc">{category.description}</span>
            {/if}
          </span>
          <i class="ank-settings-nav-chevron" aria-hidden="true"
            >chevron_right</i
          >
        </button>
      {/each}
    </nav>

    <section
      class="ank-settings-panel surface"
      aria-labelledby={activeCategory ? panelTitleId : undefined}
    >
      {#if activeCategory}
        <header class="ank-settings-panel-header">
          <i class="primary-text" aria-hidden="true">{activeCategory.icon}</i>
          <span class="ank-settings-panel-heading">
            <h3 id={panelTitleId} class="ank-settings-panel-title">
              {activeCategory.label}
            </h3>
            {#if activeCategory.description}
              <p class="ank-settings-panel-desc">
                {activeCategory.description}
              </p>
            {/if}
          </span>
        </header>

        {@render panel(activeCategory)}
      {:else}
        <p class="ank-settings-empty">表示できる設定カテゴリがありません。</p>
      {/if}
    </section>
  </div>
</dialog>

<style>
  dialog.ank-settings-dialog {
    background-color: var(--surface);
    block-size: min(44rem, calc(100dvh - 2rem));
    border: 1px solid var(--outline-variant);
    border-radius: 1.25rem;
    box-sizing: border-box;
    color: var(--on-surface);
    display: none;
    flex-direction: column;
    inline-size: min(56rem, calc(100vw - 2rem));
    inset: 0;
    margin: auto;
    max-block-size: calc(100dvh - 2rem);
    max-inline-size: calc(100vw - 2rem);
    min-inline-size: 0;
    overflow: hidden;
    padding: 0;
    transform: none;
    transition:
      opacity 140ms ease,
      transform 140ms ease;
  }

  dialog.ank-settings-dialog[open] {
    display: flex;
    opacity: 1;
    transform: none;
    visibility: visible;
  }

  dialog.ank-settings-dialog::backdrop {
    background-color: var(--scrim, rgb(0 0 0 / 48%));
  }

  .ank-settings-header {
    align-items: center;
    border-block-end: 1px solid var(--outline-variant);
    box-sizing: border-box;
    display: flex;
    flex-shrink: 0;
    gap: 0.5rem;
    min-block-size: 3.5rem;
    padding: 0.5rem 0.75rem 0.5rem 1.25rem;
  }

  .ank-settings-title {
    flex: 1 1 auto;
    font-size: 1.125rem;
    font-weight: 600;
    line-height: 1.3;
    margin: 0;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ank-settings-back {
    display: none;
    flex-shrink: 0;
    margin: 0;
  }

  .ank-settings-close {
    flex-shrink: 0;
    margin: 0;
  }

  .ank-settings-body {
    display: grid;
    flex: 1 1 auto;
    grid-template-columns: 15.5rem minmax(0, 1fr);
    min-block-size: 0;
    overflow: hidden;
  }

  .ank-settings-nav {
    border-inline-end: 1px solid var(--outline-variant);
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-block-size: 0;
    overflow-x: hidden;
    overflow-y: auto;
    padding: 0.75rem;
  }

  .ank-settings-nav-item {
    align-items: center;
    block-size: auto;
    border-radius: 0.75rem;
    color: var(--on-surface);
    display: flex;
    gap: 0.75rem;
    inline-size: 100%;
    justify-content: flex-start;
    margin: 0;
    min-block-size: 2.75rem;
    min-inline-size: 0;
    padding: 0.5rem 0.75rem;
    text-align: start;
  }

  .ank-settings-nav-item.is-active {
    background-color: var(--secondary-container);
    color: var(--on-secondary-container);
  }

  .ank-settings-nav-text {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 0.1rem;
    min-inline-size: 0;
  }

  .ank-settings-nav-label {
    font-size: 0.9rem;
    font-weight: 500;
    line-height: 1.3;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ank-settings-nav-desc {
    display: none;
    font-size: 0.75rem;
    line-height: 1.35;
    opacity: 0.78;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ank-settings-nav-chevron {
    display: none;
    flex-shrink: 0;
    opacity: 0.6;
  }

  .ank-settings-panel {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-block-size: 0;
    min-inline-size: 0;
    overflow-x: hidden;
    overflow-y: auto;
    padding: 1.25rem 1.5rem;
  }

  .ank-settings-panel-header {
    align-items: flex-start;
    border-block-end: 1px solid var(--outline-variant);
    display: flex;
    gap: 0.625rem;
    padding-block-end: 0.75rem;
  }

  .ank-settings-panel-heading {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 0.2rem;
    min-inline-size: 0;
  }

  .ank-settings-panel-title {
    font-size: 1.05rem;
    font-weight: 600;
    line-height: 1.35;
    margin: 0;
  }

  .ank-settings-panel-desc {
    color: var(--on-surface-variant);
    font-size: 0.85rem;
    line-height: 1.45;
    margin: 0;
  }

  .ank-settings-empty {
    color: var(--on-surface-variant);
    margin: 0;
  }

  @media (max-width: 759.98px) {
    dialog.ank-settings-dialog {
      block-size: 100dvh;
      border: none;
      border-radius: 0;
      inline-size: 100vw;
      max-block-size: 100dvh;
      max-inline-size: 100vw;
    }

    .ank-settings-header {
      padding-inline: 0.5rem;
    }

    .ank-settings-body {
      grid-template-columns: minmax(0, 1fr);
    }

    .ank-settings-nav {
      border-inline-end: none;
      padding: 0.75rem 1rem;
    }

    .ank-settings-nav-desc,
    .ank-settings-nav-chevron {
      display: inline-block;
    }

    .ank-settings-panel {
      padding: 1rem;
    }

    dialog.ank-settings-dialog[data-mobile-view="categories"]
      .ank-settings-panel {
      display: none;
    }

    dialog.ank-settings-dialog[data-mobile-view="detail"] .ank-settings-nav {
      display: none;
    }

    dialog.ank-settings-dialog[data-mobile-view="detail"] .ank-settings-back {
      display: inline-flex;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog.ank-settings-dialog {
      transition: none;
    }
  }
</style>
