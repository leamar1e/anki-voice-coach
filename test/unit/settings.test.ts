import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, MODELS, proxyBaseUrl } from "../../src/lib/settings";

describe("proxyBaseUrl", () => {
  it("trims whitespace and trailing slashes", () => {
    expect(proxyBaseUrl(" http://localhost:4000/anthropic/ ")).toBe("http://localhost:4000/anthropic");
  });

  it("refuses an empty address so the token never goes to api.anthropic.com", () => {
    expect(() => proxyBaseUrl("")).toThrow(/Keine Proxy-Adresse/);
    expect(() => proxyBaseUrl(undefined)).toThrow(/Keine Proxy-Adresse/);
  });

  it("refuses an address without scheme", () => {
    expect(() => proxyBaseUrl("localhost:4000")).toThrow(/http:\/\//);
  });
});

describe("defaults", () => {
  it("start on the direct API without a preset proxy address", () => {
    expect(DEFAULT_SETTINGS.connection).toBe("direct");
    expect(DEFAULT_SETTINGS.baseUrl).toBe("");
  });

  it("offer the default model in both connection modes", () => {
    for (const list of Object.values(MODELS)) {
      expect(list.map((model) => model.value)).toContain(DEFAULT_SETTINGS.model);
    }
  });
});
