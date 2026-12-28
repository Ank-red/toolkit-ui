<script lang="ts">
  import { onMount, tick } from "svelte";
  import type { BarTitleProps } from "../core/svelteComponentProps.ts";
  import { getThemeModeIcon, getThemeModeLabel } from "../core/themeControl.ts";
  import {
    applyTitlebarRootCssVars,
    computeTitlebarCssHeight,
    DEFAULT_TITLEBAR_HEIGHT,
    formatVersionLabel,
    isFlowTitlebarPosition,
    resetTitlebarRootCssVars,
    resolveToneChipClass,
    shouldRenderTitlebar,
    shouldShowCaptionButtons,
  } from "../core/titlebarLayout.ts";
  import {
    findMatchingMenuShortcutItem,
    findMenuElements,
    findMenuTrigger,
    isMenuSeparator,
    resolveAdjacentMenuId,
    resolveDropdownKeyAction,
    resolveMenuTriggerKeyAction,
    resolveTabbableMenuId,
  } from "../core/titlebarMenu.ts";
  import type { ThemeMode, TitlebarMenu } from "../core/types.ts";
  import { TitlebarState } from "../states/titlebarState.svelte.ts";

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
    enableShortcuts = false,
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
    syncSafeTop = undefined,
    syncBeerCssTop = false,
    legacyHeightCssVar = undefined,
    forceWcoMode = undefined,
    ariaLabel = "アプリケーションタイトルバー",
    leading = undefined,
    center = undefined,
    trailing = undefined,
  }: BarTitleProps = $props();

  const titlebarState = new TitlebarState({
    getWindowAdapter: () => windowAdapter,
    onThemeChange: (mode, resolved) => onThemeChange?.(mode, resolved),
  });

  let menuBarEl = $state<HTMLDivElement | null>(null);
  let preferredMenuId = $state<string | null>(null);

  const effectiveWcoActive = $derived(
    forceWcoMode ?? titlebarState.isWcoActive,
  );
  const hasSupportedAdapter = $derived(Boolean(windowAdapter?.isSupported()));
  const useFallbackTauriDragAttr = $derived(
    !hasSupportedAdapter && titlebarState.isTauri,
  );
  const isVisible = $derived(
    shouldRenderTitlebar({
      visibility,
      isTauri: titlebarState.isTauri,
      isWcoActive: effectiveWcoActive,
    }),
  );
  const showCaptions = $derived(
    shouldShowCaptionButtons({
      showWindowControls,
      isTauri: titlebarState.isTauri,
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
  const effectiveSyncSafeTop = $derived(
    syncSafeTop ?? !isFlowTitlebarPosition(position),
  );
  const activeOpenMenuId = $derived(
    menus.some((menu) => !menu.disabled && menu.id === titlebarState.openMenuId)
      ? titlebarState.openMenuId
      : null,
  );
  const tabbableMenuId = $derived(
    resolveTabbableMenuId(menus, activeOpenMenuId, preferredMenuId),
  );
  const versionLabel = $derived(formatVersionLabel(version));
  const activeThemeMode = $derived<ThemeMode>(
    themeMode ?? titlebarState.internalThemeMode,
  );
  const themeIcon = $derived(getThemeModeIcon(activeThemeMode));
  const themeLabel = $derived(getThemeModeLabel(activeThemeMode));

  $effect(() => {
    const currentSyncRoot = syncRootCssVars;
    const currentSyncSafeTop = effectiveSyncSafeTop;
    const currentSyncTop = syncBeerCssTop;
    const currentLegacyVar = legacyHeightCssVar;
    applyTitlebarRootCssVars({
      cssHeight: effectiveCssHeight,
      syncRootCssVars: currentSyncRoot,
      syncSafeTop: currentSyncSafeTop,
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
    titlebarState.syncWindowAdapter();
  });

  $effect(() => {
    titlebarState.setMenuRoot(menuBarEl ?? null);
    return () => {
      titlebarState.setMenuRoot(null);
    };
  });

  $effect(() => {
    if (titlebarState.openMenuId !== null && activeOpenMenuId === null) {
      titlebarState.closeMenu();
    }
  });

  onMount(() => {
    const useInternalTheme =
      showThemeToggle && themeMode === undefined && !onToggleTheme;
    return titlebarState.mount({
      enableInternalTheme: useInternalTheme,
      allowSystemTheme,
      themeStorageKey,
    });
  });

  function handleMenuItemSelect(action?: () => void): void {
    titlebarState.closeMenu();
    action?.();
  }

  function handleGlobalShortcutKeyDown(event: KeyboardEvent): void {
    if (
      !enableShortcuts ||
      !isVisible ||
      menus.length === 0 ||
      event.defaultPrevented
    ) {
      return;
    }
    const matched = findMatchingMenuShortcutItem(menus, event);
    if (!matched) {
      return;
    }
    event.preventDefault();
    handleMenuItemSelect(matched.onSelect);
  }

  function handleThemeClick(): void {
    titlebarState.closeMenu();
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      titlebarState.cycleInternalTheme();
    }
  }

  async function focusDropdownItem(
    menuId: string,
    position: "first" | "last",
  ): Promise<void> {
    await tick();
    const { trigger, items } = findMenuElements(menuId, menuBarEl);
    const target = position === "first" ? items[0] : items[items.length - 1];
    if (target) {
      target.focus();
    } else {
      trigger?.focus();
    }
  }

  function moveMenuByDelta(
    currentMenuId: string,
    delta: -1 | 1,
    openAndFocusItem: boolean,
  ): void {
    const nextMenuId = resolveAdjacentMenuId(menus, currentMenuId, delta);
    if (!nextMenuId) {
      return;
    }
    preferredMenuId = nextMenuId;
    if (openAndFocusItem || activeOpenMenuId !== null) {
      titlebarState.openMenu(nextMenuId);
      if (openAndFocusItem) {
        void focusDropdownItem(nextMenuId, "first");
        return;
      }
    }
    findMenuTrigger(nextMenuId, menuBarEl)?.focus();
  }

  function handleMenuTriggerKeyDown(
    event: KeyboardEvent,
    menu: TitlebarMenu,
  ): void {
    if (event.key === "Tab") {
      if (titlebarState.openMenuId !== null) {
        titlebarState.closeMenu();
      }
      return;
    }
    if (menu.disabled) {
      return;
    }
    const action = resolveMenuTriggerKeyAction(event.key);
    if (!action) {
      return;
    }
    event.preventDefault();
    if (action.type === "open-item") {
      preferredMenuId = menu.id;
      titlebarState.openMenu(menu.id);
      void focusDropdownItem(menu.id, action.position);
    } else {
      moveMenuByDelta(menu.id, action.delta, false);
    }
  }

  function handleDropdownKeyDown(
    event: KeyboardEvent,
    menu: TitlebarMenu,
  ): void {
    if (event.key === "Tab") {
      titlebarState.closeMenu();
      return;
    }
    const { items } = findMenuElements(menu.id, menuBarEl);
    if (items.length === 0) {
      return;
    }
    const activeIndex = items.findIndex(
      (item) => item === document.activeElement,
    );
    const action = resolveDropdownKeyAction(
      event.key,
      activeIndex,
      items.length,
    );
    if (!action) {
      return;
    }
    event.preventDefault();
    if (action.type === "focus-index") {
      items[action.index]?.focus();
    } else {
      moveMenuByDelta(menu.id, action.delta, true);
    }
  }
</script>

<svelte:window onkeydown={handleGlobalShortcutKeyDown} />

{#if isVisible}
  <header
    class={[
      `ank-titlebar ${surfaceClass}`,
      {
        "is-fixed": position === "fixed",
        "is-sticky": position === "sticky",
        "is-static": position === "static",
        "is-flow": position === "flow",
        "is-wco": effectiveWcoActive,
      },
    ]}
    style={`--ank-tb-h: ${height};`}
    aria-label={ariaLabel}
    data-tauri-drag-region={useFallbackTauriDragAttr ? "" : undefined}
  >
    <!-- 左側: アプリアイコン・ドロップダウンメニューバー・左寄せ時のタイトル -->
    <div class="ank-titlebar-left" data-ank-no-drag>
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
          bind:this={menuBarEl}
          class="ank-menu-bar"
          role="menubar"
          aria-label="アプリケーションメニュー"
          data-ank-titlebar-menu-root
        >
          {#each menus as menu (menu.id)}
            <div class="ank-menu-item">
              <button
                type="button"
                class={[
                  "transparent small ank-menu-trigger",
                  { active: activeOpenMenuId === menu.id },
                ]}
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={activeOpenMenuId === menu.id}
                tabindex={menu.disabled
                  ? undefined
                  : tabbableMenuId === menu.id
                    ? 0
                    : -1}
                data-ank-menu-trigger={menu.id}
                disabled={menu.disabled}
                onfocus={() => {
                  preferredMenuId = menu.id;
                }}
                onclick={() => {
                  if (!menu.disabled) {
                    preferredMenuId = menu.id;
                    titlebarState.toggleMenu(menu.id);
                  }
                }}
                onmouseenter={() => {
                  if (!menu.disabled) {
                    titlebarState.hoverMenu(menu.id);
                  }
                }}
                onkeydown={(event) => handleMenuTriggerKeyDown(event, menu)}
              >
                <span>{menu.label}</span>
                {#if menu.dot}
                  <span class="ank-indicator-dot primary" aria-hidden="true"
                  ></span>
                {/if}
              </button>

              <menu
                class={[
                  "no-wrap ank-dropdown",
                  { "is-open": activeOpenMenuId === menu.id },
                ]}
                role="menu"
                data-ank-menu-dropdown={menu.id}
                onkeydown={(event) => handleDropdownKeyDown(event, menu)}
              >
                {#each menu.items as entry, idx (entry.id ?? `${menu.id}-sep-${idx}`)}
                  {#if isMenuSeparator(entry)}
                    <li class="ank-menu-sep" role="separator">
                      <hr class="small" />
                    </li>
                  {:else}
                    <li>
                      <button
                        type="button"
                        class={[
                          "transparent ank-dropdown-btn",
                          { bold: entry.selected },
                        ]}
                        role="menuitem"
                        tabindex={-1}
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
      class={["ank-titlebar-drag", { "align-left": titleAlign === "left" }]}
      role="presentation"
      data-tauri-drag-region={useFallbackTauriDragAttr ? "" : undefined}
      onmousedown={(event) => titlebarState.startDrag(event)}
      ondblclick={(event) => titlebarState.toggleMaximize(event)}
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
            class={[
              "transparent square small ank-icon-btn",
              { "primary-text": action.active },
            ]}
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
          onclick={() => titlebarState.minimize()}
        >
          <i class="tiny" aria-hidden="true">remove</i>
        </button>

        <button
          type="button"
          class="transparent square ank-win-btn"
          aria-label={titlebarState.isMaximized ? "元のサイズに戻す" : "最大化"}
          title={titlebarState.isMaximized ? "元のサイズに戻す" : "最大化"}
          onclick={() => titlebarState.toggleMaximize()}
        >
          <i class="tiny" aria-hidden="true"
            >{titlebarState.isMaximized ? "filter_none" : "crop_square"}</i
          >
        </button>

        <button
          type="button"
          class="transparent square ank-win-btn ank-close-btn"
          aria-label="閉じる"
          title="閉じる"
          onclick={() => titlebarState.close()}
        >
          <i class="tiny" aria-hidden="true">close</i>
        </button>
      {/if}
    </div>
  </header>
{/if}

<style>
  .ank-titlebar {
    z-index: var(--ank-z-header, 50);
    display: flex;
    align-items: center;
    gap: 0.25rem;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: var(--ank-tb-h, 2.25rem);
    min-block-size: 0;
    margin: 0;
    padding: 0;
    overflow: visible;
    border-block-end: 1px solid var(--outline-variant);
    user-select: none;
  }

  .ank-titlebar.is-fixed {
    position: fixed;
    inset-block-start: 0;
    inset-inline: 0;
  }

  .ank-titlebar.is-sticky {
    position: sticky;
    inset-block-start: 0;
  }

  .ank-titlebar.is-static,
  .ank-titlebar.is-flow {
    position: relative;
    flex-shrink: 0;
    inline-size: 100%;
  }

  /* PWA Window Controls Overlay 有効時はドラッグ移動を有効化し、配置方式に応じて OS ボタン領域を退避 */
  .ank-titlebar.is-wco {
    -webkit-app-region: drag;
  }

  .ank-titlebar.is-fixed.is-wco {
    inset-block-start: env(titlebar-area-y, 0px);
    inset-inline-start: env(titlebar-area-x, 0px);
    inset-inline-end: auto;
    inline-size: env(titlebar-area-width, 100%);
    block-size: env(titlebar-area-height, var(--ank-tb-h, 2.25rem));
  }

  .ank-titlebar:is(.is-flow, .is-static, .is-sticky).is-wco {
    inline-size: 100%;
    block-size: max(var(--ank-tb-h, 2.25rem), env(titlebar-area-height, 0px));
    padding-inline-start: env(titlebar-area-x, 0px);
    padding-inline-end: max(
      0px,
      calc(100% - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100%))
    );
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
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.15rem;
    block-size: 100%;
  }

  .ank-titlebar-left {
    padding-inline-start: 0.4rem;
  }

  .ank-brand-icon,
  .ank-brand-img {
    display: inline-flex;
    flex-shrink: 0;
    justify-content: center;
    align-items: center;
    margin-inline-end: 0.2rem;
  }

  .ank-menu-bar {
    display: inline-flex;
    align-items: center;
    gap: 0.1rem;
    block-size: 100%;
  }

  .ank-menu-item {
    position: relative;
    display: inline-flex;
    align-items: center;
    block-size: 100%;
  }

  .ank-menu-trigger {
    min-inline-size: 0;
    block-size: 1.7rem;
    min-block-size: 0;
    margin: 0;
    padding-inline: 0.55rem;
    font-size: 0.78rem;
  }

  .ank-menu-item > menu.ank-dropdown {
    inset-block-start: 100%;
    inset-block-end: auto;
    inset-inline-start: 0;
    inset-inline-end: auto;
    z-index: calc(var(--ank-z-header, 50) + 5);
    visibility: hidden;
    min-inline-size: 13.5rem;
    max-inline-size: calc(100vw - 1rem);
    block-size: max-content;
    opacity: 0;
    transform: none;
    transition: none;
    pointer-events: none;
  }

  .ank-menu-item > menu.ank-dropdown.is-open {
    visibility: visible;
    opacity: 1;
    transform: none;
    pointer-events: auto;
  }

  .ank-dropdown > li {
    padding: 0;
  }

  .ank-dropdown-btn {
    justify-content: flex-start;
    inline-size: 100%;
    block-size: auto;
    min-block-size: 2.1rem;
    margin: 0;
    padding: 0.3rem 0.75rem;
    border-radius: 0;
  }

  .ank-menu-sep {
    pointer-events: none;
  }

  .ank-menu-sep hr {
    margin: 0.25rem 0;
  }

  .ank-titlebar-drag {
    display: flex;
    flex: 1 1 auto;
    justify-content: center;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
    block-size: 100%;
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
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.25rem;
  }

  .ank-chip-compact {
    block-size: 1.45rem;
    min-block-size: 0;
    padding-inline: 0.5rem;
    font-size: 0.7rem;
  }

  .ank-action-badge {
    margin-inline-start: 0.2rem;
    font-size: 0.65rem;
    font-weight: 700;
    opacity: 0.85;
  }

  .ank-icon-btn {
    position: relative;
    inline-size: 1.85rem;
    min-inline-size: 0;
    block-size: 1.85rem;
    min-block-size: 0;
    margin: 0;
  }

  .ank-win-btn {
    inline-size: 2.75rem;
    min-inline-size: 0;
    block-size: 100%;
    min-block-size: 0;
    margin: 0;
    border-radius: 0;
  }

  .ank-close-btn:hover {
    color: var(--on-error);
    background-color: var(--error);
  }

  .ank-indicator-dot {
    display: inline-block;
    inline-size: 0.42rem;
    block-size: 0.42rem;
    border-radius: 9999px;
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
