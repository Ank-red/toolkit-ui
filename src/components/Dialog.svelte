<!-- ネイティブ dialog 要素（showModal / closedby="any"＋未対応フォールバック）を用いた汎用モーダルダイアログ -->
<script lang="ts">
  import {
    isPointerOutsideDialogRect,
    resolveDialogClosedBy,
    supportsNativeDialogClosedBy,
  } from "../core/dialog.ts";
  import type { DialogProps } from "../core/svelteComponentProps.ts";

  let {
    open = $bindable(false),
    title = "",
    icon = "",
    ariaLabel = undefined,
    size = "md",
    dismissible = true,
    mobileFullscreen = false,
    fillHeight = false,
    flushBody = false,
    showCloseButton = true,
    closeLabel = "閉じる",
    onClose = undefined,
    headerLeading = undefined,
    headerActions = undefined,
    children,
    footer = undefined,
  }: DialogProps = $props();

  const headingId = $props.id();

  let dialogEl = $state<HTMLDialogElement | null>(null);
  let pressedOutsideBackdrop = false;

  const hasHeader = $derived(
    Boolean(title || icon || headerLeading || headerActions || showCloseButton),
  );

  $effect(() => {
    const isOpen = open;
    const canDismiss = dismissible;
    const node = dialogEl;
    if (!node) {
      return;
    }

    node.setAttribute("closedby", resolveDialogClosedBy(canDismiss));

    if (isOpen) {
      if (!node.open && typeof node.showModal === "function") {
        node.showModal();
      }
      return;
    }

    pressedOutsideBackdrop = false;
    if (node.open && typeof node.close === "function") {
      node.close();
    }
  });

  function closeDialog(): void {
    pressedOutsideBackdrop = false;
    if (!open) {
      return;
    }
    open = false;
    onClose?.();
  }

  function handleCancel(event: Event): void {
    event.preventDefault();
    if (!dismissible) {
      return;
    }
    closeDialog();
  }

  function handleNativeClose(): void {
    pressedOutsideBackdrop = false;
    if (open) {
      open = false;
      onClose?.();
    }
  }

  function handlePointerDown(event: PointerEvent): void {
    if (
      !open ||
      !dismissible ||
      !dialogEl ||
      event.button !== 0 ||
      supportsNativeDialogClosedBy()
    ) {
      pressedOutsideBackdrop = false;
      return;
    }
    pressedOutsideBackdrop =
      event.target === dialogEl &&
      isPointerOutsideDialogRect(
        event.clientX,
        event.clientY,
        dialogEl.getBoundingClientRect(),
      );
  }

  function handlePointerUp(event: PointerEvent): void {
    const wasOutside = pressedOutsideBackdrop;
    pressedOutsideBackdrop = false;
    if (
      !wasOutside ||
      !open ||
      !dismissible ||
      !dialogEl ||
      supportsNativeDialogClosedBy()
    ) {
      return;
    }
    if (
      event.target === dialogEl &&
      isPointerOutsideDialogRect(
        event.clientX,
        event.clientY,
        dialogEl.getBoundingClientRect(),
      )
    ) {
      closeDialog();
    }
  }

  function handlePointerCancel(): void {
    pressedOutsideBackdrop = false;
  }
</script>

<dialog
  bind:this={dialogEl}
  class={[
    "ank-dialog",
    `is-${size}`,
    {
      "is-fill-height": fillHeight,
      "is-mobile-fullscreen": mobileFullscreen,
    },
  ]}
  aria-labelledby={title ? headingId : undefined}
  aria-label={!title ? ariaLabel : undefined}
  oncancel={handleCancel}
  onclose={handleNativeClose}
  onpointerdown={handlePointerDown}
  onpointerup={handlePointerUp}
  onpointercancel={handlePointerCancel}
>
  {#if hasHeader}
    <header class="ank-dialog-header">
      {#if headerLeading}
        {@render headerLeading()}
      {/if}

      {#if icon}
        <i class="ank-dialog-icon primary-text" aria-hidden="true">{icon}</i>
      {/if}

      {#if title}
        <h2 id={headingId} class="ank-dialog-title">{title}</h2>
      {:else}
        <span class="ank-dialog-spacer" aria-hidden="true"></span>
      {/if}

      {#if headerActions}
        {@render headerActions()}
      {/if}

      {#if showCloseButton}
        <button
          type="button"
          class="transparent circle small ank-dialog-close"
          aria-label={closeLabel}
          title={closeLabel}
          disabled={!dismissible}
          onclick={closeDialog}
        >
          <i aria-hidden="true">close</i>
        </button>
      {/if}
    </header>
  {/if}

  <div class={["ank-dialog-body", { "is-flush": flushBody }]}>
    {@render children()}
  </div>

  {#if footer}
    <footer class="ank-dialog-footer">
      {@render footer()}
    </footer>
  {/if}
</dialog>

<style>
  dialog.ank-dialog {
    inset: 0;
    display: none;
    flex-direction: column;
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: calc(100dvw - 2rem);
    block-size: fit-content;
    max-block-size: calc(100dvh - 2rem);
    margin: auto;
    padding: 0;
    overflow: hidden;
    color: var(--on-surface);
    background-color: var(--surface);
    border: 1px solid var(--outline-variant);
    border-radius: 1.25rem;
    transform: none;
    transition:
      opacity 140ms ease,
      transform 140ms ease;
  }

  dialog.ank-dialog.is-sm {
    inline-size: min(28rem, calc(100dvw - 2rem));
  }

  dialog.ank-dialog.is-md {
    inline-size: min(38rem, calc(100dvw - 2rem));
  }

  dialog.ank-dialog.is-lg {
    inline-size: min(48rem, calc(100dvw - 2rem));
  }

  dialog.ank-dialog.is-xl {
    inline-size: min(56rem, calc(100dvw - 2rem));
  }

  dialog.ank-dialog.is-fill-height {
    block-size: min(44rem, calc(100dvh - 2rem));
  }

  dialog.ank-dialog[open] {
    display: flex;
    visibility: visible;
    opacity: 1;
    transform: none;
  }

  dialog.ank-dialog:modal {
    overscroll-behavior: contain;
  }

  /* BeerCSS overlay.css が dialog::backdrop を非表示化するため明示的に可視化・半透明暗転させる */
  dialog.ank-dialog::backdrop {
    visibility: hidden;
    overflow: hidden;
    background-color: var(--overlay, rgb(0 0 0 / 50%));
    opacity: 0;
    overscroll-behavior: contain;
    transition: opacity 140ms ease;
  }

  dialog.ank-dialog[open]::backdrop,
  dialog.ank-dialog:modal::backdrop {
    visibility: visible;
    opacity: 1;
  }

  dialog.ank-dialog > header.ank-dialog-header {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.5rem;
    box-sizing: border-box;
    min-block-size: 3.5rem;
    padding: 0.5rem 0.75rem 0.5rem 1.25rem;
    background-color: var(--surface-container-high);
    border-block-end: 1px solid var(--outline-variant);
  }

  .ank-dialog-icon {
    flex-shrink: 0;
  }

  .ank-dialog-title {
    flex: 1 1 auto;
    min-inline-size: 0;
    margin: 0;
    overflow: hidden;
    font-size: 1.125rem;
    font-weight: 600;
    line-height: 1.3;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ank-dialog-spacer {
    flex: 1 1 auto;
  }

  .ank-dialog-close {
    flex-shrink: 0;
    margin: 0;
  }

  .ank-dialog-body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 1rem;
    box-sizing: border-box;
    min-inline-size: 0;
    min-block-size: 0;
    padding: 1.25rem 1.5rem;
    overflow-x: hidden;
    overflow-y: auto;
  }

  .ank-dialog-body.is-flush {
    gap: 0;
    padding: 0;
    overflow: hidden;
  }

  dialog.ank-dialog > footer.ank-dialog-footer {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 0.5rem;
    box-sizing: border-box;
    min-block-size: 0;
    padding: 0.75rem 1.25rem;
    background-color: var(--surface-container-low);
    border-block-start: 1px solid var(--outline-variant);
  }

  @media (max-width: 759.98px) {
    dialog.ank-dialog.is-mobile-fullscreen {
      inline-size: 100dvw;
      max-inline-size: 100dvw;
      block-size: 100dvh;
      max-block-size: 100dvh;
      border: none;
      border-radius: 0;
    }

    dialog.ank-dialog.is-mobile-fullscreen > header.ank-dialog-header {
      padding-inline: 0.5rem;
    }

    dialog.ank-dialog.is-mobile-fullscreen > .ank-dialog-body:not(.is-flush) {
      padding: 1rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog.ank-dialog,
    dialog.ank-dialog::backdrop {
      transition: none;
    }
  }
</style>
