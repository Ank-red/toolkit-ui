<script lang="ts">
  import { onMount } from "svelte";
  import BarTitle from "../src/components/BarTitle.svelte";
  import Dialog from "../src/components/Dialog.svelte";
  import SettingsAboutPanel from "../src/components/SettingsAboutPanel.svelte";
  import SettingsDialog from "../src/components/SettingsDialog.svelte";
  import type {
    SettingsCategoryItem,
    SettingsChangelogRelease,
    SettingsLicenseItem,
    ThemeMode,
    TitlebarAction,
    TitlebarAlign,
    TitlebarBadge,
    TitlebarMenu,
    TitlebarPosition,
    TitlebarWindowAdapter,
  } from "../src/core/types.ts";

  type SimMode = "tauri" | "wco-right" | "wco-left" | "browser";

  let simMode = $state<SimMode>("tauri");
  let titlebarPosition = $state<TitlebarPosition>("flow");
  let titleAlign = $state<TitlebarAlign>("center");
  let showMenus = $state<boolean>(true);
  let isMaximizedSim = $state<boolean>(false);
  let settingsOpen = $state<boolean>(false);
  let activeCategoryId = $state<string>("");
  let confirmDialogOpen = $state<boolean>(false);
  let confirmDialogBusy = $state<boolean>(false);
  let lastEvent = $state<string>("準備完了");
  let activeView = $state<"overview" | "editor" | "settings">("overview");
  let themeMode = $state<ThemeMode>("dark");

  const settingsCategories: readonly SettingsCategoryItem[] = [
    {
      id: "general",
      label: "一般",
      icon: "tune",
      description: "表示やテーマなどの基本設定",
    },
    {
      id: "appearance",
      label: "外観",
      icon: "palette",
      description: "タイトルバー配置やスクロール表示の確認",
    },
    {
      id: "about",
      label: "ソフトウェア情報",
      icon: "info",
      description: "バージョン・ライセンス・変更履歴",
    },
  ];

  const sampleLicenses: readonly SettingsLicenseItem[] = [
    {
      name: "Svelte",
      version: "5.0.0",
      license: "MIT",
      copyright: "Copyright (c) Svelte Contributors",
      url: "https://svelte.dev",
    },
    {
      name: "BeerCSS",
      version: "5.0.0",
      license: "MIT",
      copyright: "Copyright (c) BeerCSS Contributors",
      url: "https://www.beercss.com",
    },
  ];

  const sampleChangelog: readonly SettingsChangelogRelease[] = [
    {
      version: "1.2.0",
      date: "2026-12-22",
      commits: [
        { message: "Add: 共通設定ダイアログとソフトウェア情報パネルを追加" },
        { message: "Add: スクロール領域のシェルと細いスクロールバーを追加" },
        { message: "Change: ライセンスを MPL-2.0 単一構成へ整理" },
      ],
    },
    {
      version: "1.1.0",
      date: "2026-12-10",
      commits: [
        { message: "Add: 変更履歴グルーピング補助を追加" },
        { message: "Fix: 公開成果物の型定義同期を改善" },
      ],
    },
  ];

  onMount(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === ",") {
        event.preventDefault();
        settingsOpen = true;
        lastEvent = "Ctrl+, で設定ダイアログを開いた";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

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
                shortcut: "Ctrl+,",
                selected: activeView === "settings",
                onSelect: () => {
                  activeView = "settings";
                  settingsOpen = true;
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
                  activeCategoryId = "about";
                  settingsOpen = true;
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
  class={[
    "ank-app-shell wco-sim-stage",
    {
      "sim-wco-right": simMode === "wco-right",
      "sim-wco-left": simMode === "wco-left",
    },
  ]}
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
    version="1.2.0"
    subtitle="document.json"
    icon="widgets"
    position={forceWcoMode ? "fixed" : titlebarPosition}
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

  <div class="ank-app-scroll">
    <main class="responsive playground-main">
      <article class="border">
        <h5>ANKRED Toolkit UI 検証プレイグラウンド</h5>
        <p>
          Tauri デスクトップ・PWA Window Controls Overlay・通常ブラウザの 3
          環境での タイトルバー表示と BeerCSS
          テーマ連動を確認するための単体検証画面です。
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
              <button
                type="button"
                class={titlebarPosition === "flow" ? "secondary" : "border"}
                onclick={() => {
                  titlebarPosition =
                    titlebarPosition === "flow" ? "fixed" : "flow";
                  lastEvent = `タイトルバー配置: ${titlebarPosition}`;
                }}
              >
                配置: {titlebarPosition}
              </button>
              <button
                type="button"
                class="primary"
                onclick={() => {
                  settingsOpen = true;
                  lastEvent = "設定ダイアログを開いた";
                }}
              >
                <i>settings</i>
                <span>設定ダイアログ</span>
              </button>
              <button
                type="button"
                class="border"
                onclick={() => {
                  confirmDialogBusy = false;
                  confirmDialogOpen = true;
                  lastEvent = "汎用ダイアログを開いた";
                }}
              >
                <i>open_in_new</i>
                <span>汎用ダイアログ</span>
              </button>
            </nav>
          </div>
        </div>

        <div class="space"></div>

        <article class="surface-container">
          <nav class="wrap">
            <span class="chip border">現在画面: {activeView}</span>
            <span class="chip border">テーマ: {themeMode}</span>
            <span class="chip border"
              >最大化: {isMaximizedSim ? "ON" : "OFF"}</span
            >
            <span class="chip border">配置: {titlebarPosition}</span>
            <span class="chip fill primary">最新イベント: {lastEvent}</span>
          </nav>
        </article>

        <div class="playground-scroll-demo">
          {#each [1, 2, 3, 4, 5, 6] as idx (idx)}
            <article class="surface-container-low">
              <h6>スクロール確認カード {idx}</h6>
              <p>
                `.ank-app-shell` と `.ank-app-scroll` により、縦スクロール時にも
                タイトルバー右端へスクロールバーが重ならないことを確認できます。
              </p>
            </article>
          {/each}
        </div>
      </article>
    </main>
  </div>
</div>

<SettingsDialog
  bind:open={settingsOpen}
  bind:activeCategoryId
  categories={settingsCategories}
  title="アプリケーション設定"
  onClose={() => {
    lastEvent = "設定ダイアログを閉じた";
  }}
>
  {#snippet panel(category)}
    {#if category.id === "general"}
      <p>基本設定カテゴリのサンプル表示です。</p>
      <nav class="wrap">
        <button
          type="button"
          class={titleAlign === "center" ? "primary" : "border"}
          onclick={() => {
            titleAlign = "center";
          }}
        >
          中央タイトル
        </button>
        <button
          type="button"
          class={titleAlign === "left" ? "primary" : "border"}
          onclick={() => {
            titleAlign = "left";
          }}
        >
          左寄せタイトル
        </button>
      </nav>
    {:else if category.id === "appearance"}
      <p>タイトルバーの配置モードを切り替えて挙動を確認できます。</p>
      <nav class="wrap">
        <button
          type="button"
          class={titlebarPosition === "flow" ? "primary" : "border"}
          onclick={() => {
            titlebarPosition = "flow";
          }}
        >
          flow（上端フロー）
        </button>
        <button
          type="button"
          class={titlebarPosition === "fixed" ? "primary" : "border"}
          onclick={() => {
            titlebarPosition = "fixed";
          }}
        >
          fixed（固定オーバーレイ）
        </button>
      </nav>
    {:else if category.id === "about"}
      <SettingsAboutPanel
        appName="Sample Workspace App"
        version="1.2.0"
        description="共通設定ダイアログおよびソフトウェア情報パネルの検証サンプル。"
        icon="widgets"
        license="MPL-2.0"
        licenseUrl="https://www.mozilla.org/MPL/2.0/"
        author="ANKRED"
        authorUrl="https://ank.red"
        repositoryUrl="https://github.com/Ank-red/toolkit-ui"
        repositoryLabel="Ank-red/toolkit-ui"
        licenses={sampleLicenses}
        changelog={sampleChangelog}
      >
        {#snippet updateSection()}
          <nav class="wrap">
            <span class="chip border">最新バージョンです</span>
            <button
              type="button"
              class="border"
              onclick={() => {
                lastEvent = "更新確認を実行";
              }}
            >
              <i>refresh</i>
              <span>更新を確認</span>
            </button>
          </nav>
        {/snippet}
      </SettingsAboutPanel>
    {/if}
  {/snippet}
</SettingsDialog>

<Dialog
  bind:open={confirmDialogOpen}
  title="汎用ダイアログ検証"
  icon="tune"
  size="sm"
  dismissible={!confirmDialogBusy}
  onClose={() => {
    lastEvent = "汎用ダイアログを閉じた";
  }}
>
  <p class="no-margin">
    背景クリック・Escape キー・閉じるボタンで閉じられる汎用モーダルです。
    処理中ロックを切り替えると閉鎖抑止も検証できます。
  </p>
  <label class="checkbox">
    <input type="checkbox" bind:checked={confirmDialogBusy} />
    <span>処理中ロック（閉鎖を抑止）</span>
  </label>

  {#snippet footer()}
    <button
      type="button"
      class="border small"
      disabled={confirmDialogBusy}
      onclick={() => {
        confirmDialogOpen = false;
        lastEvent = "汎用ダイアログをキャンセルした";
      }}
    >
      キャンセル
    </button>
    <button
      type="button"
      class="primary small"
      disabled={confirmDialogBusy}
      onclick={() => {
        confirmDialogOpen = false;
        lastEvent = "汎用ダイアログを確定した";
      }}
    >
      確定
    </button>
  {/snippet}
</Dialog>
