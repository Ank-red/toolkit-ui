import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { isEditableTarget } from "../src/core/domInput.ts";
import {
  createUpdateController,
  formatByteSize,
  isValidUpdateChannel,
  selectUpdateEndpointsFromReleases,
  UPDATE_CHANNEL_OPTIONS,
} from "../src/core/updater.ts";
import {
  beerCssFontSanitizerPlugin,
  sanitizeBeerCssFonts,
} from "../src/core/vitePlugin.ts";

describe("toolkit-ui DOM入力判定・フォントサニタイザ・自動更新制御", () => {
  test("公開ビルド済み BarTitle.svelte が flow 配置でも is-wco と OS 退避 padding を保持する", () => {
    const builtComponent = readFileSync(
      path.resolve(
        import.meta.dir,
        "..",
        "dist",
        "components",
        "BarTitle.svelte",
      ),
      "utf8",
    );
    expect(builtComponent).toContain('"is-wco": effectiveWcoActive');
    expect(builtComponent).toContain(
      ".ank-titlebar:is(.is-flow, .is-static, .is-sticky).is-wco",
    );
    expect(builtComponent).toContain(
      "padding-inline-start: env(titlebar-area-x, 0px);",
    );
  });

  test("isEditableTarget が入力欄・contenteditable を正しく判定する", () => {
    expect(isEditableTarget(null)).toBe(false);
    expect(
      isEditableTarget({ tagName: "INPUT" } as unknown as EventTarget),
    ).toBe(true);
    expect(
      isEditableTarget({ tagName: "BUTTON" } as unknown as EventTarget),
    ).toBe(false);
    expect(
      isEditableTarget({ isContentEditable: true } as unknown as EventTarget),
    ).toBe(true);
  });

  test("beerCssFontSanitizerPlugin が未使用フォント定義と jsDelivr フォールバックを除去する", () => {
    const sample = `
@font-face { font-family: "Material Symbols Outlined"; src: url(material-symbols-outlined.woff2) format("woff2"), url(https://cdn.jsdelivr.net/npm/foo.woff2) format("woff2"); }
@font-face { font-family: "Material Symbols Rounded"; src: url(https://cdn.jsdelivr.net/npm/bar.woff2); }
`;
    const cleaned = sanitizeBeerCssFonts(sample);
    expect(cleaned).toContain("Material Symbols Outlined");
    expect(cleaned).toContain("material-symbols-outlined.woff2");
    expect(cleaned).not.toContain("Material Symbols Rounded");
    expect(cleaned).not.toContain("cdn.jsdelivr.net");

    const plugin = beerCssFontSanitizerPlugin();
    const out = plugin.transform(
      sample,
      "x:/repo/node_modules/beercss/dist/cdn/beer.min.css",
    );
    expect(out).not.toBeNull();
    expect(out?.code).not.toContain("cdn.jsdelivr.net");
    expect(plugin.transform(sample, "x:/repo/src/app.css")).toBeNull();
  });

  test("createUpdateController がチャンネル切替競合を破棄し、expectedVersion 照合と二重実行拒否を行う", async () => {
    const memory = new Map<string, string>();
    let releaseSlowPre!: () => void;
    const slowPreGate = new Promise<void>((resolve) => {
      releaseSlowPre = resolve;
    });
    const installed: Array<{ endpoint: string; expectedVersion: string }> = [];
    let releaseInstall!: () => void;
    const installGate = new Promise<void>((resolve) => {
      releaseInstall = resolve;
    });

    const controller = createUpdateController({
      appVersion: "1.0.0",
      channelStorageKey: "test_channel",
      releasesApiUrl: "https://api.github.com/repos/Ank-red/demo/releases",
      stableFallbackEndpoint:
        "https://github.com/Ank-red/demo/releases/latest/download/latest.json",
      isSupported: () => true,
      storage: {
        getItem: (k) => memory.get(k) ?? null,
        setItem: (k, v) => {
          memory.set(k, v);
        },
      },
      fetchFn: (async () =>
        new Response(
          JSON.stringify([
            {
              tag_name: "v1.1.0-pre.1",
              draft: false,
              prerelease: true,
              assets: [
                {
                  name: "latest.json",
                  browser_download_url:
                    "https://github.com/Ank-red/demo/releases/download/v1.1.0-pre.1/latest.json",
                },
              ],
            },
            {
              tag_name: "v1.0.2",
              draft: false,
              prerelease: false,
              assets: [
                {
                  name: "latest.json",
                  browser_download_url:
                    "https://github.com/Ank-red/demo/releases/download/v1.0.2/latest.json",
                },
              ],
            },
          ]),
          { status: 200 },
        )) as unknown as typeof fetch,
      checkEndpoint: async (endpoint) => {
        if (endpoint.includes("pre.1")) {
          await slowPreGate;
          return {
            available: true,
            currentVersion: "1.0.0",
            version: "1.1.0-pre.1",
            body: "pre",
            date: null,
          };
        }
        return {
          available: true,
          currentVersion: "1.0.0",
          version: "1.0.2",
          body: "stable",
          date: null,
        };
      },
      installEndpoint: async ({ endpoint, expectedVersion }) => {
        installed.push({ endpoint, expectedVersion });
        await installGate;
        return { shouldRelaunch: false };
      },
    });

    const prePromise = controller.check("pre-release");
    controller.setChannel("stable");
    const stableResult = await controller.check("stable");
    releaseSlowPre();
    const preResult = await prePromise;

    expect(preResult.stale).toBe(true);
    expect(stableResult.stale).toBe(false);
    expect(stableResult.sameMajor?.version).toBe("1.0.2");

    const firstInstall = controller.install("same-major");
    await expect(controller.install("same-major")).rejects.toThrow(
      /実行中です/,
    );
    releaseInstall();
    await firstInstall;

    expect(installed).toEqual([
      {
        endpoint:
          "https://github.com/Ank-red/demo/releases/download/v1.0.2/latest.json",
        expectedVersion: "1.0.2",
      },
    ]);

    const errController = createUpdateController({
      appVersion: "1.0.0",
      channelStorageKey: "test_channel_2",
      releasesApiUrl: "https://api.github.com/repos/Ank-red/demo/releases",
      stableFallbackEndpoint:
        "https://github.com/Ank-red/demo/releases/latest/download/latest.json",
      isSupported: () => true,
      fetchFn: (async () => {
        throw new Error("certificate store not found");
      }) as unknown as typeof fetch,
      checkEndpoint: async () => {
        throw new Error("unreachable");
      },
      installEndpoint: async () => ({ shouldRelaunch: false }),
    });
    await expect(
      errController.check("stable", { throwOnError: true }),
    ).rejects.toThrow(/certificate store not found/);

    expect(formatByteSize(1536)).toBe("1.5 KB");
    expect(
      selectUpdateEndpointsFromReleases([], "stable", "1.0.0")
        .hasAnyChannelRelease,
    ).toBe(false);

    // 3 チャンネル（stable / pre-release / lts）と LTS EOL 検知（N+2 安定版存在時）
    expect(UPDATE_CHANNEL_OPTIONS.map((c) => c.value)).toEqual([
      "stable",
      "pre-release",
      "lts",
    ]);
    expect(isValidUpdateChannel("lts")).toBe(true);

    const ltsSelected = selectUpdateEndpointsFromReleases(
      [
        {
          tag_name: "v3.0.0",
          draft: false,
          prerelease: false,
          assets: [
            {
              name: "latest.json",
              browser_download_url:
                "https://github.com/Ank-red/demo/releases/download/v3.0.0/latest.json",
            },
          ],
        },
        {
          tag_name: "v1.4.2",
          draft: false,
          prerelease: false,
          assets: [
            {
              name: "latest.json",
              browser_download_url:
                "https://github.com/Ank-red/demo/releases/download/v1.4.2/latest.json",
            },
          ],
        },
      ],
      "lts",
      "1.4.0",
    );
    expect(ltsSelected.sameMajorTag).toBe("v1.4.2");
    expect(ltsSelected.majorUpgradeTag).toBe("v3.0.0");
    expect(ltsSelected.isLtsEol).toBe(true);
  });
});
