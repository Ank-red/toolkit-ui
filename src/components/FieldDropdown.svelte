<!-- ダイアログ内クリップを回避するポータル型 BeerCSS v5 カスタムドロップダウン -->
<script lang="ts">
  import type { FieldDropdownProps } from "../core/svelteComponentProps.ts";
  import type { FieldDropdownValue } from "../core/types.ts";

  let {
    value = $bindable(),
    options,
    label = undefined,
    ariaLabel = undefined,
    disabled = false,
    full = false,
    onchange = undefined,
  }: FieldDropdownProps = $props();

  let containerEl = $state<HTMLDivElement | null>(null);
  let buttonEl = $state<HTMLButtonElement | null>(null);
  let panelEl = $state<HTMLDivElement | null>(null);
  let isOpen = $state<boolean>(false);
  let activeIndex = $state<number>(0);
  let panelStyle = $state<string>("");

  const selectedLabel = $derived(
    options.find((opt) => opt.value === value)?.label ?? String(value ?? ""),
  );

  function portal(node: HTMLElement): () => void {
    document.body.appendChild(node);
    return () => {
      node.remove();
    };
  }

  function updatePanelPosition(): void {
    if (!buttonEl || typeof window === "undefined") return;
    const rect = buttonEl.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const gap = 5;
    const spaceBelow = viewportH - rect.bottom - gap;
    const spaceAbove = rect.top - gap;
    const shouldOpenUp = spaceBelow < 240 && spaceAbove > spaceBelow;
    const availableHeight = shouldOpenUp ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(96, Math.min(256, availableHeight - 8));
    const minWidth = Math.min(rect.width, Math.max(120, viewportW - 16));
    const maxWidth = Math.max(minWidth, viewportW - 16);
    const left = Math.max(8, Math.min(rect.left, viewportW - minWidth - 8));
    const verticalRule = shouldOpenUp
      ? `bottom: ${Math.max(8, viewportH - rect.top + gap)}px; top: auto;`
      : `top: ${Math.max(8, rect.bottom + gap)}px; bottom: auto;`;

    panelStyle = `${verticalRule} left: ${left}px; min-width: ${minWidth}px; max-width: ${maxWidth}px; max-height: ${maxHeight}px;`;
  }

  function moveActiveIndex(delta: -1 | 1): void {
    if (options.length === 0) return;
    for (let step = 1; step <= options.length; step += 1) {
      const next =
        (activeIndex + delta * step + options.length) % options.length;
      if (!options[next]?.disabled) {
        activeIndex = next;
        const buttons =
          panelEl?.querySelectorAll<HTMLButtonElement>('[role="option"]');
        buttons?.[activeIndex]?.focus();
        return;
      }
    }
  }

  $effect(() => {
    if (!isOpen || typeof window === "undefined") return;
    updatePanelPosition();

    const selectedIdx = options.findIndex(
      (opt) => opt.value === value && !opt.disabled,
    );
    const firstEnabledIdx = options.findIndex((opt) => !opt.disabled);
    activeIndex = selectedIdx >= 0 ? selectedIdx : Math.max(0, firstEnabledIdx);

    const handleViewportChange = (event: Event): void => {
      if (
        event.type === "scroll" &&
        event.target instanceof Node &&
        panelEl?.contains(event.target)
      ) {
        return;
      }
      updatePanelPosition();
    };

    const handleCaptureKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        isOpen = false;
        buttonEl?.focus();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        event.stopPropagation();
        moveActiveIndex(1);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        event.stopPropagation();
        moveActiveIndex(-1);
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        const chosen = options[activeIndex];
        if (chosen !== undefined && !chosen.disabled) {
          selectItem(chosen.value);
        } else {
          isOpen = false;
        }
        buttonEl?.focus();
      }
    };

    window.addEventListener("scroll", handleViewportChange, true);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("keydown", handleCaptureKeyDown, true);

    return () => {
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("keydown", handleCaptureKeyDown, true);
    };
  });

  function toggleOpen(): void {
    if (disabled) return;
    if (!isOpen) {
      updatePanelPosition();
    }
    isOpen = !isOpen;
  }

  function selectItem(nextVal: FieldDropdownValue): void {
    isOpen = false;
    if (nextVal === value) return;
    value = nextVal;
    onchange?.(nextVal);
  }

  function handleWindowPointerDown(event: PointerEvent): void {
    if (!isOpen) return;
    const target = event.target;
    if (
      target instanceof Node &&
      (containerEl?.contains(target) || panelEl?.contains(target))
    ) {
      return;
    }
    isOpen = false;
  }
</script>

<svelte:window onpointerdown={handleWindowPointerDown} />

<div
  bind:this={containerEl}
  class={["ank-dropdown-container", full && "full-width"]}
>
  {#if label}
    <span class="ank-dropdown-label">{label}</span>
  {/if}

  <button
    bind:this={buttonEl}
    type="button"
    class="border small ank-dropdown-button"
    aria-label={ariaLabel ?? label}
    aria-haspopup="listbox"
    aria-expanded={isOpen}
    {disabled}
    onclick={toggleOpen}
  >
    <span class="ank-dropdown-sizer">
      <span class="ank-dropdown-text">{selectedLabel}</span>
      {#each options as opt, i (`${String(opt.value)}-${i}`)}
        <span class="ank-dropdown-ghost" aria-hidden="true">{opt.label}</span>
      {/each}
    </span>
    <i class={["ank-dropdown-arrow", isOpen && "rotated"]} aria-hidden="true"
      >arrow_drop_down</i
    >
  </button>

  {#if isOpen}
    <div
      bind:this={panelEl}
      {@attach portal}
      data-field-dropdown-panel
      class="ank-dropdown-panel surface-container elevate"
      style={panelStyle}
      role="listbox"
      aria-label={ariaLabel ?? label}
    >
      {#each options as opt, i (`${String(opt.value)}-${i}`)}
        <button
          type="button"
          class={["ank-dropdown-option", opt.value === value && "selected"]}
          role="option"
          aria-selected={opt.value === value}
          disabled={opt.disabled}
          onmouseenter={() => {
            if (!opt.disabled) activeIndex = i;
          }}
          onclick={() => {
            if (!opt.disabled) selectItem(opt.value);
          }}
        >
          <span class="max ank-truncate">{opt.label}</span>
          {#if opt.value === value}
            <i class="tiny primary-text" aria-hidden="true">check</i>
          {/if}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .ank-dropdown-arrow {
    flex-shrink: 0;
    transition: transform 0.15s ease;
  }

  .ank-dropdown-arrow.rotated {
    transform: rotate(180deg);
  }

  .ank-dropdown-button {
    display: inline-flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.45rem;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    margin: 0;
    padding-inline: 0.85rem 0.55rem;
  }

  .ank-dropdown-container {
    position: relative;
    display: inline-flex;
    flex-direction: column;
    min-width: 0;
    max-width: 100%;
  }

  .ank-dropdown-container.full-width {
    display: flex;
    flex: 1 1 0%;
    width: 100%;
  }

  .ank-dropdown-ghost {
    visibility: hidden;
    height: 0;
    pointer-events: none;
    user-select: none;
  }

  .ank-dropdown-label {
    margin-bottom: 0.25rem;
    padding-left: 0.25rem;
    overflow: hidden;
    font-size: 0.75rem;
    text-overflow: ellipsis;
    white-space: nowrap;
    opacity: 0.82;
  }

  .ank-dropdown-option {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    inline-size: 100%;
    block-size: auto;
    min-block-size: 2.2rem;
    margin: 0;
    padding: 0.45rem 0.75rem;
    overflow: hidden;
    font-size: 0.85rem;
    line-height: 1.3;
    text-align: left;
    text-transform: none;
    color: inherit;
    background: transparent;
    border: none;
    border-radius: 0.4rem;
    box-shadow: none;
    cursor: pointer;
  }

  .ank-dropdown-option::after,
  .ank-dropdown-option::before {
    content: none;
    display: none;
  }

  .ank-dropdown-option:hover:not(:disabled) {
    background-color: var(--surface-container-high);
  }

  .ank-dropdown-option.selected {
    font-weight: 600;
    background-color: var(--secondary-container);
  }

  .ank-dropdown-panel {
    position: fixed;
    z-index: var(--ank-z-toast, 200);
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    box-sizing: border-box;
    padding: 0.35rem;
    overflow-y: auto;
    border: 1px solid var(--outline-variant);
    border-radius: 0.55rem;
  }

  .ank-dropdown-sizer {
    display: inline-grid;
    flex: 1;
    min-width: 0;
    text-align: left;
  }

  .ank-dropdown-text,
  .ank-dropdown-ghost {
    grid-area: 1 / 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ank-truncate {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
