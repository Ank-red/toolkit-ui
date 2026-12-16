<script lang="ts">
  import { onMount, tick, type Snippet } from "svelte";
  import { getThemeModeIcon, getThemeModeLabel } from "../core/themeControl.ts";
  import {
    applyTitlebarRootCssVars,
    computeTitlebarCssHeight,
    DEFAULT_TITLEBAR_HEIGHT,
    formatVersionLabel,
    resetTitlebarRootCssVars,
    resolveToneChipClass,
    shouldRenderTitlebar,
    shouldShowCaptionButtons,
  } from "../core/titlebarLayout.ts";
  import type {
    CaptionControlsVisibility,
    ResolvedColorMode,
    ThemeMode,
    TitlebarAction,
    TitlebarAlign,
    TitlebarBadge,
    TitlebarMenu,
    TitlebarMenuEntry,
    TitlebarPosition,
    TitlebarVisibility,
    TitlebarWindowAdapter,
  } from "../core/types.ts";
  import { TitlebarState } from "../states/titlebarState.svelte.ts";

  interface Props {
    title: string;
    version?: string;
    subtitle?: string;
    icon?: string;
    iconSrc?: string;
    iconAlt?: string;
    titleAlign?: TitlebarAlign;
    visibility?: TitlebarVisibility;
    position?: TitlebarPosition;
    height?: string;
    surfaceClass?: string;
    menus?: readonly TitlebarMenu[];
    badges?: readonly TitlebarBadge[];
    actions?: readonly TitlebarAction[];
    showThemeToggle?: boolean;
    themeMode?: ThemeMode;
    allowSystemTheme?: boolean;
    themeStorageKey?: string;
    onToggleTheme?: () => void;
    onThemeChange?: (mode: ThemeMode, resolved: ResolvedColorMode) => void;
    windowAdapter?: TitlebarWindowAdapter | null;
    showWindowControls?: CaptionControlsVisibility;
    syncRootCssVars?: boolean;
    syncBeerCssTop?: boolean;
    legacyHeightCssVar?: string;
    forceWcoMode?: boolean;
    ariaLabel?: string;
    leading?: Snippet;
    center?: Snippet;
    trailing?: Snippet;
  }

  let {
    title,
    version = "",
    subtitle = "",
    icon = "",
    iconSrc = "",
    iconAlt = "",
    titleAlign = "center",
    visibility = "auto",
    position = "fixed",
    height = DEFAULT_TITLEBAR_HEIGHT,
    surfaceClass = "surface-container-low",
    menus = [],
    badges = [],
    actions = [],
    showThemeToggle = false,
    themeMode = undefined,
    allowSystemTheme = true,
    themeStorageKey = undefined,
    onToggleTheme = undefined,
    onThemeChange = undefined,
    windowAdapter = null,
    showWindowControls = "auto",
    syncRootCssVars = true,
    syncBeerCssTop = false,
    legacyHeightCssVar = undefined,
    forceWcoMode = undefined,
    ariaLabel = "アプリケーションタイトルバー",
    leading = undefined,
    center = undefined,
    trailing = undefined,
  }: Props = $props();

  const state = new TitlebarState({
    getWindowAdapter: () => windowAdapter,
    onThemeChange: (mode, resolved) => onThemeChange?.(mode, resolved),
  });

  const effectiveWcoActive = $derived(forceWcoMode ?? state.isWcoActive);
  const hasSupportedAdapter = $derived(Boolean(windowAdapter?.isSupported()));
  const useFallbackTauriDragAttr = $derived(
    !hasSupportedAdapter && state.isTauri,
  );
  const isVisible = $derived(
    shouldRenderTitlebar({
      visibility,
      isTauri: state.isTauri,
      isWcoActive: effectiveWcoActive,
    }),
  );
  const showCaptions = $derived(
    shouldShowCaptionButtons({
      showWindowControls,
      isTauri: state.isTauri,
      hasAdapter: hasSupportedAdapter,
      isWcoActive: effectiveWcoActive,
    }),
  );
  const effectiveCssHeight = $derived(
    computeTitlebarCssHeight({
      visible: isVisible,
      position,
      isWcoActive: effectiveWcoActive,
      height,
    }),
  );
  const versionLabel = $derived(formatVersionLabel(version));
  const activeThemeMode = $derived<ThemeMode>(
    themeMode ?? state.internalThemeMode,
  );
  const themeIcon = $derived(getThemeModeIcon(activeThemeMode));
  const themeLabel = $derived(getThemeModeLabel(activeThemeMode));

  $effect(() => {
    const currentSyncRoot = syncRootCssVars;
    const currentSyncTop = syncBeerCssTop;
    const currentLegacyVar = legacyHeightCssVar;
    applyTitlebarRootCssVars({
      cssHeight: effectiveCssHeight,
      syncRootCssVars: currentSyncRoot,
      syncBeerCssTop: currentSyncTop,
      legacyHeightCssVar: currentLegacyVar,
    });
    return () => {
      resetTitlebarRootCssVars({
        syncRootCssVars: currentSyncRoot,
        syncBeerCssTop: currentSyncTop,
        legacyHeightCssVar: currentLegacyVar,
      });
    };
  });

  $effect(() => {
    void windowAdapter;
    state.syncWindowAdapter();
  });

  onMount(() => {
    const useInternalTheme =
      showThemeToggle && themeMode === undefined && !onToggleTheme;
    return state.mount({
      enableInternalTheme: useInternalTheme,
      allowSystemTheme,
      themeStorageKey,
    });
  });

  function isSeparator(entry: TitlebarMenuEntry): entry is {
    readonly kind: "separator";
    readonly id?: string;
  } {
    return entry.kind === "separator";
  }

  function handleMenuItemSelect(action?: () => void): void {
    state.closeMenu();
    action?.();
  }

  function handleThemeClick(): void {
    state.closeMenu();
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      state.cycleInternalTheme();
    }
  }

  function findMenuElements(menuId: string): {
    trigger: HTMLButtonElement | null;
    items: HTMLButtonElement[];
  } {
    if (typeof document === "undefined") {
      return { trigger: null, items: [] };
    }
    let trigger: HTMLButtonElement | null = null;
    for (const el of document.querySelectorAll<HTMLButtonElement>(
      "[data-ank-menu-trigger]",
    )) {
      if (el.dataset.ankMenuTrigger === menuId) {
        trigger = el;
        break;
      }
    }
    let dropdown: HTMLElement | null = null;
    for (const el of document.querySelectorAll<HTMLElement>(
      "[data-ank-menu-dropdown]",
    )) {
      if (el.dataset.ankMenuDropdown === menuId) {
        dropdown = el;
        break;
      }
    }
    const items = dropdown
      ? Array.from(
          dropdown.querySelectorAll<HTMLButtonElement>(
            'button[role="menuitem"]:not(:disabled)',
          ),
        )
      : [];
    return { trigger, items };
  }

  async function focusDropdownItem(
    menuId: string,
    position: "first" | "last",
  ): Promise<void> {
    await tick();
    const { items } = findMenuElements(menuId);
    if (items.length === 0) {
      return;
    }
    const target = position === "first" ? items[0] : items[items.length - 1];
    target?.focus();
  }

  function moveMenuByDelta(
    currentMenuId: string,
    delta: -1 | 1,
    openAndFocusItem: boolean,
  ): void {
    const enabledMenus = menus.filter((m) => !m.disabled);
    if (enabledMenus.length === 0) {
      return;
    }
    const currentIndex = enabledMenus.findIndex((m) => m.id === currentMenuId);
    const nextIndex =
      currentIndex < 0
        ? 0
        : (currentIndex + delta + enabledMenus.length) % enabledMenus.length;
    const nextMenu = enabledMenus[nextIndex];
    if (!nextMenu) {
      return;
    }
    if (openAndFocusItem || state.openMenuId !== null) {
      state.openMenu(nextMenu.id);
      if (openAndFocusItem) {
        void focusDropdownItem(nextMenu.id, "first");
      } else {
        findMenuElements(nextMenu.id).trigger?.focus();
      }
    } else {
      findMenuElements(nextMenu.id).trigger?.focus();
    }
  }

  function handleMenuTriggerKeyDown(
    event: KeyboardEvent,
    menu: TitlebarMenu,
  ): void {
    if (menu.disabled) {
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        state.openMenu(menu.id);
        void focusDropdownItem(menu.id, "first");
        break;
      case "ArrowUp":
        event.preventDefault();
        state.openMenu(menu.id);
        void focusDropdownItem(menu.id, "last");
        break;
      case "ArrowRight":
        event.preventDefault();
        moveMenuByDelta(menu.id, 1, false);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveMenuByDelta(menu.id, -1, false);
        break;
      default:
        break;
    }
  }

  function handleDropdownKeyDown(
    event: KeyboardEvent,
    menu: TitlebarMenu,
  ): void {
    const { items } = findMenuElements(menu.id);
    if (items.length === 0) {
      return;
    }
    const activeIndex = items.findIndex(
      (item) => item === document.activeElement,
    );
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const nextIndex =
          activeIndex < 0 ? 0 : (activeIndex + 1) % items.length;
        items[nextIndex]?.focus();
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prevIndex = activeIndex <= 0 ? items.length - 1 : activeIndex - 1;
        items[prevIndex]?.focus();
        break;
      }
      case "Home":
        event.preventDefault();
        items[0]?.focus();
        break;
      case "End":
        event.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case "ArrowRight":
        event.preventDefault();
        moveMenuByDelta(menu.id, 1, true);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveMenuByDelta(menu.id, -1, true);
        break;
      default:
        break;
    }
  }
</script>

{#if isVisible}
  <header
    class={`ank-titlebar ${surfaceClass}`}
    class:is-fixed={position === "fixed"}
    class:is-sticky={position === "sticky"}
    class:is-static={position === "static"}
    class:is-wco={effectiveWcoActive && position === "fixed"}
    style={`--ank-tb-h: ${height};`}
    aria-label={ariaLabel}
    data-tauri-drag-region={useFallbackTauriDragAttr ? "" : undefined}
  >
    <!-- 左側: アプリアイコン・ドロップダウンメニューバー・左寄せ時のタイトル -->
    <div class="ank-titlebar-left" data-ank-titlebar-menu-root data-ank-no-drag>
      {#if iconSrc}
        <img
          src={iconSrc}
          alt={iconAlt}
          class="ank-brand-img circle"
          width="18"
          height="18"
        />
      {:else if icon}
        <span class="ank-brand-icon" aria-hidden="true">
          <i class="primary-text tiny">{icon}</i>
        </span>
      {/if}

      {#if menus.length > 0}
        <div
          class="ank-menu-bar"
          role="menubar"
          aria-label="アプリケーションメニュー"
        >
          {#each menus as menu (menu.id)}
            <div class="ank-menu-item">
              <button
                type="button"
                class="transparent small ank-menu-trigger"
                class:active={state.openMenuId === menu.id}
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={state.openMenuId === menu.id}
                data-ank-menu-trigger={menu.id}
                disabled={menu.disabled}
                onclick={() => state.toggleMenu(menu.id)}
                onmouseenter={() => state.hoverMenu(menu.id)}
                onkeydown={(event) => handleMenuTriggerKeyDown(event, menu)}
              >
                <span>{menu.label}</span>
                {#if menu.dot}
                  <span class="ank-indicator-dot primary" aria-hidden="true"
                  ></span>
                {/if}
              </button>

              <menu
                class="no-wrap left ank-dropdown"
                class:active={state.openMenuId === menu.id}
                role="menu"
                data-ank-menu-dropdown={menu.id}
                onkeydown={(event) => handleDropdownKeyDown(event, menu)}
              >
                {#each menu.items as entry, idx (entry.id ?? `${menu.id}-sep-${idx}`)}
                  {#if isSeparator(entry)}
                    <li class="ank-menu-sep" role="separator">
                      <hr class="small" />
                    </li>
                  {:else}
                    <li>
                      <button
                        type="button"
                        class="transparent ank-dropdown-btn"
                        class:bold={entry.selected}
                        role="menuitem"
                        disabled={entry.disabled}
                        onclick={() => handleMenuItemSelect(entry.onSelect)}
                      >
                        {#if entry.icon}
                          <i class="tiny" aria-hidden="true">{entry.icon}</i>
                        {/if}
                        <span class="max left-align">{entry.label}</span>
                        {#if entry.shortcut}
                          <span class="small-text ank-muted"
                            >{entry.shortcut}</span
                          >
                        {/if}
                        {#if entry.badge}
                          <span class="chip tiny fill primary no-margin"
                            >{entry.badge}</span
                          >
                        {/if}
                        {#if entry.dot}
                          <span
                            class="ank-indicator-dot tertiary"
                            aria-hidden="true"
                          ></span>
                        {/if}
                        {#if entry.selected}
                          <i class="tiny primary-text" aria-hidden="true"
                            >check</i
                          >
                        {/if}
                      </button>
                    </li>
                  {/if}
                {/each}
              </menu>
            </div>
          {/each}
        </div>
      {/if}

      {#if leading}
        {@render leading()}
      {/if}
    </div>

    <!-- 中央（または左寄せ）: ドラッグ移動領域 & タイトル・バージョン・バッジ -->
    <div
      class="ank-titlebar-drag"
      class:align-left={titleAlign === "left"}
      role="presentation"
      data-tauri-drag-region={useFallbackTauriDragAttr ? "" : undefined}
      onmousedown={(event) => state.startDrag(event)}
      ondblclick={(event) => state.toggleMaximize(event)}
    >
      {#if center}
        {@render center()}
      {:else}
        <span
          class="ank-title-text ank-truncate"
          data-tauri-drag-region={useFallbackTauriDragAttr ? "" : undefined}
        >
          <span class="bold">{title}</span>
          {#if versionLabel}
            <span class="ank-version-text">{versionLabel}</span>
          {/if}
          {#if subtitle}
            <span class="ank-subtitle-sep" aria-hidden="true">—</span>
            <span class="ank-subtitle-text">{subtitle}</span>
          {/if}
        </span>

        {#if badges.length > 0}
          <div class="ank-badges" data-ank-no-drag>
            {#each badges as badge (badge.id)}
              {#if badge.onClick}
                <button
                  type="button"
                  class={`chip tiny no-margin ank-chip-compact ${resolveToneChipClass(badge.tone)}`}
                  title={badge.title ?? badge.label}
                  aria-label={badge.ariaLabel ?? badge.label}
                  onclick={badge.onClick}
                >
                  {#if badge.icon}
                    <i class="tiny" aria-hidden="true">{badge.icon}</i>
                  {/if}
                  <span>{badge.label}</span>
                  {#if badge.dot}
                    <span class="ank-indicator-dot primary" aria-hidden="true"
                    ></span>
                  {/if}
                </button>
              {:else}
                <span
                  class={`chip tiny no-margin ank-chip-compact ${resolveToneChipClass(badge.tone)}`}
                  title={badge.title ?? badge.label}
                  role={badge.ariaLabel && badge.ariaLabel !== badge.label
                    ? "status"
                    : undefined}
                  aria-label={badge.ariaLabel && badge.ariaLabel !== badge.label
                    ? badge.ariaLabel
                    : undefined}
                >
                  {#if badge.icon}
                    <i class="tiny" aria-hidden="true">{badge.icon}</i>
                  {/if}
                  <span>{badge.label}</span>
                  {#if badge.dot}
                    <span class="ank-indicator-dot primary" aria-hidden="true"
                    ></span>
                  {/if}
                </span>
              {/if}
            {/each}
          </div>
        {/if}
      {/if}
    </div>

    <!-- 右側: 汎用アクション・テーマ切替・キャプション 3 ボタン -->
    <div class="ank-titlebar-right" data-ank-no-drag>
      {#if trailing}
        {@render trailing()}
      {/if}

      {#each actions as action (action.id)}
        {#if action.variant === "chip" || action.label}
          <button
            type="button"
            class={`chip tiny no-margin ank-chip-compact ${resolveToneChipClass(action.tone ?? (action.active ? "primary" : "neutral"))}`}
            title={action.title ?? action.label ?? ""}
            aria-label={action.ariaLabel ?? action.title ?? action.label ?? ""}
            aria-pressed={action.active}
            disabled={action.disabled}
            onclick={action.onClick}
          >
            {#if action.icon}
              <i class="tiny" aria-hidden="true">{action.icon}</i>
            {/if}
            {#if action.label}
              <span>{action.label}</span>
            {/if}
            {#if action.badge}
              <span class="ank-action-badge">{action.badge}</span>
            {/if}
          </button>
        {:else}
          <button
            type="button"
            class="transparent square small ank-icon-btn"
            class:primary-text={action.active}
            title={action.title ?? ""}
            aria-label={action.ariaLabel ?? action.title ?? ""}
            aria-pressed={action.active}
            disabled={action.disabled}
            onclick={action.onClick}
          >
            {#if action.icon}
              <i class="tiny" aria-hidden="true">{action.icon}</i>
            {/if}
            {#if action.badge}
              <span class="badge min primary" aria-hidden="true"
                >{action.badge}</span
              >
            {/if}
          </button>
        {/if}
      {/each}

      {#if showThemeToggle}
        <button
          type="button"
          class="transparent square small ank-icon-btn"
          title={`テーマ切替（現在: ${themeLabel}）`}
          aria-label={`テーマ切替（現在: ${themeLabel}）`}
          onclick={handleThemeClick}
        >
          <i class="tiny" aria-hidden="true">{themeIcon}</i>
        </button>
      {/if}

      {#if showCaptions}
        <button
          type="button"
          class="transparent square ank-win-btn"
          aria-label="最小化"
          title="最小化"
          onclick={() => state.minimize()}
        >
          <i class="tiny" aria-hidden="true">remove</i>
        </button>

        <button
          type="button"
          class="transparent square ank-win-btn"
          aria-label={state.isMaximized ? "元のサイズに戻す" : "最大化"}
          title={state.isMaximized ? "元のサイズに戻す" : "最大化"}
          onclick={() => state.toggleMaximize()}
        >
          <i class="tiny" aria-hidden="true"
            >{state.isMaximized ? "filter_none" : "crop_square"}</i
          >
        </button>

        <button
          type="button"
          class="transparent square ank-win-btn ank-close-btn"
          aria-label="閉じる"
          title="閉じる"
          onclick={() => state.close()}
        >
          <i class="tiny" aria-hidden="true">close</i>
        </button>
      {/if}
    </div>
  </header>
{/if}

<style>
  .ank-titlebar {
    align-items: center;
    block-size: var(--ank-tb-h, 2.25rem);
    border-block-end: 1px solid var(--outline-variant);
    box-sizing: border-box;
    display: flex;
    gap: 0.25rem;
    inline-size: 100%;
    margin: 0;
    min-block-size: 0;
    overflow: visible;
    padding: 0;
    user-select: none;
    z-index: 1000;
  }

  .ank-titlebar.is-fixed {
    inset-block-start: 0;
    inset-inline: 0;
    position: fixed;
  }

  .ank-titlebar.is-sticky {
    inset-block-start: 0;
    position: sticky;
  }

  .ank-titlebar.is-static {
    position: relative;
  }

  /* PWA Window Controls Overlay 有効時は OS が開放した矩形領域へ自動配置し、CSS ドラッグを有効化 */
  .ank-titlebar.is-wco {
    block-size: env(titlebar-area-height, var(--ank-tb-h, 2.25rem));
    inline-size: env(titlebar-area-width, 100%);
    inset-block-start: env(titlebar-area-y, 0px);
    inset-inline-end: auto;
    inset-inline-start: env(titlebar-area-x, 0px);
    -webkit-app-region: drag;
  }

  .ank-titlebar.is-wco :global(button),
  .ank-titlebar.is-wco :global(a),
  .ank-titlebar.is-wco :global(menu),
  .ank-titlebar.is-wco :global(input),
  .ank-titlebar.is-wco :global(select),
  .ank-titlebar.is-wco :global(textarea),
  .ank-titlebar.is-wco :global(label),
  .ank-titlebar.is-wco :global([role="button"]),
  .ank-titlebar.is-wco [data-ank-no-drag] {
    -webkit-app-region: no-drag;
  }

  .ank-titlebar-left,
  .ank-titlebar-right {
    align-items: center;
    block-size: 100%;
    display: inline-flex;
    flex-shrink: 0;
    gap: 0.15rem;
  }

  .ank-titlebar-left {
    padding-inline-start: 0.4rem;
  }

  .ank-brand-icon,
  .ank-brand-img {
    align-items: center;
    display: inline-flex;
    flex-shrink: 0;
    justify-content: center;
    margin-inline-end: 0.2rem;
  }

  .ank-menu-bar {
    align-items: center;
    block-size: 100%;
    display: inline-flex;
    gap: 0.1rem;
  }

  .ank-menu-item {
    align-items: center;
    block-size: 100%;
    display: inline-flex;
    position: relative;
  }

  .ank-menu-trigger {
    block-size: 1.7rem;
    font-size: 0.78rem;
    margin: 0;
    min-block-size: 0;
    min-inline-size: 0;
    padding-inline: 0.55rem;
  }

  .ank-dropdown {
    block-size: max-content;
    inset-block-end: auto;
    inset-block-start: 100%;
    inset-inline-end: auto;
    inset-inline-start: 0;
    max-inline-size: calc(100vw - 1rem);
    min-inline-size: 13.5rem;
    z-index: 1100;
  }

  .ank-dropdown.active {
    transform: none;
  }

  .ank-dropdown > li {
    padding: 0;
  }

  .ank-dropdown-btn {
    block-size: auto;
    border-radius: 0;
    inline-size: 100%;
    justify-content: flex-start;
    margin: 0;
    min-block-size: 2.1rem;
    padding: 0.3rem 0.75rem;
  }

  .ank-menu-sep {
    pointer-events: none;
  }

  .ank-menu-sep hr {
    margin: 0.25rem 0;
  }

  .ank-titlebar-drag {
    align-items: center;
    block-size: 100%;
    display: flex;
    flex: 1 1 auto;
    gap: 0.4rem;
    justify-content: center;
    min-width: 0;
    padding-inline: 0.5rem;
  }

  .ank-titlebar-drag.align-left {
    justify-content: flex-start;
  }

  .ank-title-text {
    font-size: 0.78rem;
    pointer-events: none;
  }

  .ank-truncate {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ank-version-text,
  .ank-subtitle-sep,
  .ank-muted {
    margin-inline-start: 0.3rem;
    opacity: 0.72;
  }

  .ank-subtitle-text {
    margin-inline-start: 0.3rem;
  }

  .ank-badges {
    align-items: center;
    display: inline-flex;
    flex-shrink: 0;
    gap: 0.25rem;
  }

  .ank-chip-compact {
    block-size: 1.45rem;
    font-size: 0.7rem;
    min-block-size: 0;
    padding-inline: 0.5rem;
  }

  .ank-action-badge {
    font-size: 0.65rem;
    font-weight: 700;
    margin-inline-start: 0.2rem;
    opacity: 0.85;
  }

  .ank-icon-btn {
    block-size: 1.85rem;
    inline-size: 1.85rem;
    margin: 0;
    min-block-size: 0;
    min-inline-size: 0;
    position: relative;
  }

  .ank-win-btn {
    block-size: 100%;
    border-radius: 0;
    inline-size: 2.75rem;
    margin: 0;
    min-block-size: 0;
    min-inline-size: 0;
  }

  .ank-close-btn:hover {
    background-color: var(--error);
    color: var(--on-error);
  }

  .ank-indicator-dot {
    block-size: 0.42rem;
    border-radius: 9999px;
    display: inline-block;
    inline-size: 0.42rem;
  }

  @media (max-width: 560px) {
    .ank-win-btn {
      inline-size: 2.15rem;
    }

    .ank-version-text,
    .ank-subtitle-sep,
    .ank-subtitle-text {
      display: none;
    }
  }
</style>
