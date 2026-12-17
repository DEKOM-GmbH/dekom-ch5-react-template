import type {
  ProjectConfig,
  XPanelEnvironment,
} from "../config/defineProjectConfig";

export interface SelectedXPanelEnvironment {
  name: string;
  environment: XPanelEnvironment;
  /** The reason for the selection of this environment, for the startup log and the dev badge */
  reason: string;
}

/**
 * Selects the processor that this build communicates with:
 * 1. Production build: always `site`.
 * 2. Dev server with VITE_XPANEL_ENVIRONMENT (for example in .env.local): that entry.
 * 3. Dev server on a host that `whenOpenedOnHost` lists: that entry.
 * 4. All other dev server cases: the first development entry, or `site` if there is no entry.
 */
export function selectXPanelEnvironment(
  xpanelConfig: ProjectConfig["xpanel"],
): SelectedXPanelEnvironment {
  if (import.meta.env.PROD) {
    return {
      name: "site",
      environment: xpanelConfig.site,
      reason: "production build",
    };
  }

  const developmentEntries = Object.entries(xpanelConfig.development);
  const requestedName = import.meta.env.VITE_XPANEL_ENVIRONMENT as
    string | undefined;

  if (requestedName) {
    if (requestedName === "site") {
      return {
        name: "site",
        environment: xpanelConfig.site,
        reason: "VITE_XPANEL_ENVIRONMENT",
      };
    }
    const requested = xpanelConfig.development[requestedName];
    if (requested) {
      return {
        name: requestedName,
        environment: requested,
        reason: "VITE_XPANEL_ENVIRONMENT",
      };
    }
    console.warn(
      `[XPanel] VITE_XPANEL_ENVIRONMENT="${requestedName}" is not in config.xpanel.development`,
    );
  }

  const currentHost = window.location.hostname.toLowerCase();
  const matchingEntry = developmentEntries.find(
    ([, environment]) =>
      environment.whenOpenedOnHost?.toLowerCase() === currentHost,
  );
  if (matchingEntry) {
    return {
      name: matchingEntry[0],
      environment: matchingEntry[1],
      reason: `opened on ${currentHost}`,
    };
  }

  const firstEntry = developmentEntries[0] as
    (typeof developmentEntries)[number] | undefined;
  if (firstEntry) {
    return {
      name: firstEntry[0],
      environment: firstEntry[1],
      reason: "first development entry",
    };
  }

  return {
    name: "site",
    environment: xpanelConfig.site,
    reason: "no development entries",
  };
}
