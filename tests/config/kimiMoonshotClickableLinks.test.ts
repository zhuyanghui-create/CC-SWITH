import { describe, expect, it } from "vitest";
import { claudeDesktopProviderPresets } from "@/config/claudeDesktopProviderPresets";
import { providerPresets } from "@/config/claudeProviderPresets";
import { codexProviderPresets } from "@/config/codexProviderPresets";
import { hermesProviderPresets } from "@/config/hermesProviderPresets";
import { openclawProviderPresets } from "@/config/openclawProviderPresets";
import { opencodeProviderPresets } from "@/config/opencodeProviderPresets";

const AFFILIATE_QUERY = "?aff=cc-switch";
const USER_LINK_HOSTS = ["kimi.com", "moonshot.cn"];

const presetGroups = [
  { app: "claude-desktop", presets: claudeDesktopProviderPresets },
  { app: "claude", presets: providerPresets },
  { app: "codex", presets: codexProviderPresets },
  { app: "hermes", presets: hermesProviderPresets },
  { app: "openclaw", presets: openclawProviderPresets },
  { app: "opencode", presets: opencodeProviderPresets },
] as const;

const hasUserLinkHost = (url: string | undefined) =>
  Boolean(url && USER_LINK_HOSTS.some((host) => url.includes(host)));

const isClickableField = (app: string, field: "websiteUrl" | "apiKeyUrl") =>
  field === "websiteUrl" || app === "codex" || app === "opencode";

describe("Kimi and Moonshot user-clickable preset links", () => {
  it("adds the cc-switch affiliate query to website and API key links", () => {
    const clickableLinks = presetGroups.flatMap(({ app, presets }) =>
      presets.flatMap((preset) =>
        (["websiteUrl", "apiKeyUrl"] as const).flatMap((field) => {
          const url = preset[field];
          return isClickableField(app, field) && hasUserLinkHost(url)
            ? [{ app, preset: preset.name, field, url }]
            : [];
        }),
      ),
    );

    expect(clickableLinks).toHaveLength(14);
    expect(clickableLinks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          app: "codex",
          preset: "Kimi",
          field: "apiKeyUrl",
          url: "https://platform.moonshot.cn/console/api-keys?aff=cc-switch",
        }),
        expect.objectContaining({
          app: "opencode",
          preset: "Kimi For Coding",
          field: "websiteUrl",
          url: "https://www.kimi.com/code/docs/?aff=cc-switch",
        }),
      ]),
    );

    for (const link of clickableLinks) {
      expect(link.url, `${link.app} ${link.preset} ${link.field}`).toMatch(
        new RegExp(`${AFFILIATE_QUERY.replace("?", "\\?")}$`),
      );
    }
  });

  it("keeps Kimi and Moonshot API request URLs free of affiliate queries", () => {
    const serializedPresets = presetGroups
      .map(({ presets }) => JSON.stringify(presets))
      .join("\n");

    expect(serializedPresets).not.toContain("api.kimi.com/coding?aff=");
    expect(serializedPresets).not.toContain("api.kimi.com/coding/v1?aff=");
    expect(serializedPresets).not.toContain("api.kimi.com/v1?aff=");
    expect(serializedPresets).not.toContain("api.moonshot.cn/v1?aff=");
    expect(serializedPresets).not.toContain("api.moonshot.cn/anthropic?aff=");
  });
});
