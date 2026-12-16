<script lang="ts">
  import BarTitle from "./components/BarTitle.svelte";
  import type {
    ThemeMode,
    TitlebarAction,
    TitlebarAlign,
    TitlebarBadge,
    TitlebarMenu,
    TitlebarWindowAdapter,
  } from "./core/types.ts";

  type SimMode = "tauri" | "wco-right" | "wco-left" | "browser";

  let simMode = $state<SimMode>("tauri");
  let titleAlign = $state<TitlebarAlign>("center");
  let showMenus = $state<boolean>(true);
  let isMaximizedSim = $state<boolean>(false);
  let lastEvent = $state<string>("準備完了");
  let activeView = $state<"overview" | "editor" | "settings">("overview");
  let themeMode = $state<ThemeMode>("dark");

  const mockWindowAdapter: TitlebarWindowAdapter = {
    isSupported: () => simMode === "tauri",
    isMaximized: async () => isMaximizedSim,
    minimize: async () => {
      lastEvent = "ウィンドウ最小化を実行";
    },
    toggleMaximize: async () => {
      isMaximizedSim = !isMaximizedSim;
      lastEvent = isMaximizedSim ? "最大化を実行" : "元のサイズに戻すを実行";
    },
    close: async () => {
      lastEvent = "ウィンドウ閉じるを実行";
    },
    startDragging: async () => {
      lastEvent = "ウィンドウドラッグ開始";
    },
    onResized: async () => () => {},
  };

  const menus = $derived<readonly TitlebarMenu[]>(
    showMenus
      ? [
          {
            id: "file",
            label: "ファイル",
            items: [
              {
                id: "new",
                label: "新規作成",
                icon: "note_add",
                shortcut: "Ctrl+N",
                onSelect: () => {
                  lastEvent = "ファイル > 新規作成";
                },
              },
              {
                id: "save",
                label: "保存",
                icon: "save",
                dot: true,
                onSelect: () => {
                  lastEvent = "ファイル > 保存";
                },
              },
              { kind: "separator" },
              {
                id: "close",
                label: "終了",
                icon: "close",
                onSelect: () => {
                  lastEvent = "ファイル > 終了";
                },
              },
            ],
          },
          {
            id: "view",
            label: "表示",
            items: [
              {
                id: "overview",
                label: "概要",
                icon: "dashboard",
                selected: activeView === "overview",
                onSelect: () => {
                  activeView = "overview";
                  lastEvent = "表示 > 概要";
                },
              },
              {
                id: "editor",
                label: "編集",
                icon: "edit",
                selected: activeView === "editor",
                onSelect: () => {
                  activeView = "editor";
                  lastEvent = "表示 > 編集";
                },
              },
              {
                id: "settings",
                label: "設定",
                icon: "settings",
                selected: activeView === "settings",
                onSelect: () => {
                  activeView = "settings";
                  lastEvent = "表示 > 設定";
                },
              },
            ],
          },
          {
            id: "help",
            label: "ヘルプ",
            dot: true,
            items: [
              {
                id: "update",
                label: "更新の確認",
                icon: "system_update",
                badge: "v1.0.0",
                onSelect: () => {
                  lastEvent = "ヘルプ > 更新の確認";
                },
              },
              {
                id: "about",
                label: "このアプリについて",
                icon: "info",
                onSelect: () => {
                  lastEvent = "ヘルプ > このアプリについて";
                },
              },
            ],
          },
        ]
      : [],
  );

  const badges = $derived<readonly TitlebarBadge[]>([
    {
      id: "status",
      label: simMode === "tauri" ? "未保存" : "PWA モード",
      tone: "warning",
      dot: simMode === "tauri",
    },
  ]);

  const actions = $derived<readonly TitlebarAction[]>([
    {
      id: "notify",
      label: "更新あり",
      icon: "system_update",
      badge: "1",
      tone: "primary",
      variant: "chip",
      onClick: () => {
        lastEvent = "更新通知チップをクリック";
      },
    },
  ]);

  const showWindowControls = $derived(simMode === "tauri" ? "always" : "never");
  const visibility = $derived(simMode === "browser" ? "auto" : "always");
  const forceWcoMode = $derived(
    simMode === "wco-right" || simMode === "wco-left",
  );

  function handleThemeChange(mode: ThemeMode): void {
    themeMode = mode;
    lastEvent = `テーマ変更: ${mode}`;
  }
</script>

<div
  class="wco-sim-stage"
  class:sim-wco-right={simMode === "wco-right"}
  class:sim-wco-left={simMode === "wco-left"}
>
  {#if simMode === "wco-right"}
    <div
      class="wco-sim-caption wco-sim-caption-right surface-container-high"
      aria-label="OS キャプションボタン領域（Windows 想定）"
    >
      <span class="small-text">Win OS</span>
    </div>
  {:else if simMode === "wco-left"}
    <div
      class="wco-sim-caption wco-sim-caption-left surface-container-high"
      aria-label="OS キャプションボタン領域（macOS 想定）"
    >
      <span class="small-text">Mac OS</span>
    </div>
  {/if}

  <BarTitle
    title="Sample Workspace App"
    version="1.0.0-pre.1"
    subtitle="document.json"
    icon="widgets"
    {titleAlign}
    {visibility}
    {menus}
    {badges}
    {actions}
    showThemeToggle={true}
    allowSystemTheme={true}
    onThemeChange={handleThemeChange}
    windowAdapter={mockWindowAdapter}
    {showWindowControls}
    {forceWcoMode}
  />
</div>

<main class="responsive playground-main">
  <article class="border">
    <h5>ANKRED Toolkit UI 検証プレイグラウンド</h5>
    <p>
      Tauri デスクトップ・PWA Window Controls Overlay・通常ブラウザの 3 環境での
      タイトルバー表示と BeerCSS テーマ連動を確認するための単体検証画面です。
    </p>

    <div class="grid">
      <div class="s12 m6">
        <h6>動作環境シミュレーション</h6>
        <nav class="wrap">
          <button
            type="button"
            class={simMode === "tauri" ? "primary" : "border"}
            onclick={() => {
              simMode = "tauri";
              lastEvent = "Tauri デスクトップ擬似モードへ切替";
            }}
          >
            <i>desktop_windows</i>
            <span>Tauri</span>
          </button>
          <button
            type="button"
            class={simMode === "wco-right" ? "primary" : "border"}
            onclick={() => {
              simMode = "wco-right";
              lastEvent = "PWA WCO（右キャプション想定）へ切替";
            }}
          >
            <i>web_asset</i>
            <span>PWA WCO (Win)</span>
          </button>
          <button
            type="button"
            class={simMode === "wco-left" ? "primary" : "border"}
            onclick={() => {
              simMode = "wco-left";
              lastEvent = "PWA WCO（左キャプション想定）へ切替";
            }}
          >
            <i>laptop_mac</i>
            <span>PWA WCO (Mac)</span>
          </button>
          <button
            type="button"
            class={simMode === "browser" ? "primary" : "border"}
            onclick={() => {
              simMode = "browser";
              lastEvent = "通常ブラウザ（auto 非表示）へ切替";
            }}
          >
            <i>tab</i>
            <span>通常ブラウザ</span>
          </button>
        </nav>
      </div>

      <div class="s12 m6">
        <h6>レイアウト・メニュー設定</h6>
        <nav class="wrap">
          <button
            type="button"
            class={titleAlign === "center" ? "secondary" : "border"}
            onclick={() => {
              titleAlign = "center";
            }}
          >
            中央タイトル
          </button>
          <button
            type="button"
            class={titleAlign === "left" ? "secondary" : "border"}
            onclick={() => {
              titleAlign = "left";
            }}
          >
            左寄せタイトル
          </button>
          <button
            type="button"
            class={showMenus ? "secondary" : "border"}
            onclick={() => {
              showMenus = !showMenus;
            }}
          >
            メニューバー: {showMenus ? "ON" : "OFF"}
          </button>
        </nav>
      </div>
    </div>

    <div class="space"></div>

    <article class="surface-container">
      <nav class="wrap">
        <span class="chip border">現在画面: {activeView}</span>
        <span class="chip border">テーマ: {themeMode}</span>
        <span class="chip border">最大化: {isMaximizedSim ? "ON" : "OFF"}</span>
        <span class="chip fill primary">最新イベント: {lastEvent}</span>
      </nav>
    </article>
  </article>
</main>
