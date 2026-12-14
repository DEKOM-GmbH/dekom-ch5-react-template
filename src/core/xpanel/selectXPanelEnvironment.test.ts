import { afterEach, describe, expect, it, vi } from "vitest";
import { selectXPanelEnvironment } from "./selectXPanelEnvironment";

const xpanelConfig = {
  site: { host: "10.0.0.10", ipIds: ["0x03"] },
  development: {
    office: { host: "192.168.1.50", ipIds: ["0x03", "0x04"] },
    homeOffice: {
      host: "192.168.178.20",
      ipIds: ["0x03"],
      whenOpenedOnHost: "localhost",
    },
  },
};

const openOnHost = (hostname: string) =>
  vi.stubGlobal("window", { location: { hostname } });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("selectXPanelEnvironment", () => {
  it("always uses the site in a production build", () => {
    vi.stubEnv("PROD", true);
    vi.stubEnv("VITE_XPANEL_ENVIRONMENT", "office");
    openOnHost("localhost");
    expect(selectXPanelEnvironment(xpanelConfig).name).toBe("site");
  });

  it("uses VITE_XPANEL_ENVIRONMENT on the dev server", () => {
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_XPANEL_ENVIRONMENT", "office");
    openOnHost("localhost");
    expect(selectXPanelEnvironment(xpanelConfig).name).toBe("office");
  });

  it("picks the entry whose whenOpenedOnHost matches", () => {
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_XPANEL_ENVIRONMENT", "");
    openOnHost("LOCALHOST");
    expect(selectXPanelEnvironment(xpanelConfig).name).toBe("homeOffice");
  });

  it("falls back to the first development entry", () => {
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_XPANEL_ENVIRONMENT", "");
    openOnHost("192.168.1.99");
    expect(selectXPanelEnvironment(xpanelConfig).name).toBe("office");
  });

  it("falls back to the site without development entries", () => {
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_XPANEL_ENVIRONMENT", "");
    openOnHost("192.168.1.99");
    expect(
      selectXPanelEnvironment({ ...xpanelConfig, development: {} }).name,
    ).toBe("site");
  });
});
