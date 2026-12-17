import type { Theme } from "../theme";

export interface XPanelEnvironment {
  /** The IP address or host name of the processor */
  host: string;
  /** One or more IPIDs. If there are two or more, XPanel shows the IPID picker. */
  ipIds: string[];
  roomId?: string;
  /** Websocket token from the processor (`websocketTokenGenerate`). If empty, the processor login is used. */
  authToken?: string;
  /** Only for the dev server: selects this environment automatically when you open the page on this host name */
  whenOpenedOnHost?: string;
}

export interface ProjectConfig {
  project: {
    name: string;
    /** Path below public/, for example "./assets/logo.png" */
    logo: string;
  };
  xpanel: {
    /** The real site. All production builds always use this entry. */
    site: XPanelEnvironment;
    /**
     * Only for the dev server. Put the object in `import.meta.env.DEV ? { ... } : {}`,
     * so that these hosts and tokens do not go into a .ch5z.
     */
    development: Record<string, XPanelEnvironment>;
  };
  admin: {
    /**
     * The PIN for the admin pages. The panel checks it. If the processor sends
     * a PIN on joinMap.admin.processorPin, the panel uses that PIN. This PIN is then the fallback.
     */
    pin: string;
    /** Closes the PIN dialog after this number of seconds with no key press (0 = never) */
    pinDialogTimeoutSeconds: number;
  };
  ui: {
    /** Root font size in px. It scales all rem-based sizes. */
    rootFontSize: number;
    /** The design at the first start. A panel keeps the last design that it was set to. */
    theme: Theme;
    /** Shows the light / dark switch in the top bar */
    showThemeToggle: boolean;
  };
}

export const defineProjectConfig = (config: ProjectConfig): ProjectConfig => {
  const problems: string[] = [];
  const environments = {
    site: config.xpanel.site,
    ...config.xpanel.development,
  };
  for (const [environmentName, environment] of Object.entries(environments)) {
    if (!environment.host) {
      problems.push(`xpanel.${environmentName}.host is empty`);
    }
    if (environment.ipIds.length === 0) {
      problems.push(`xpanel.${environmentName}.ipIds is empty`);
    }
    for (const ipId of environment.ipIds) {
      if (!/^0x[0-9a-f]{2}$/i.test(ipId)) {
        problems.push(
          `xpanel.${environmentName}.ipIds: "${ipId}" is not like "0x03"`,
        );
      }
    }
  }
  if (config.admin.pinDialogTimeoutSeconds < 0) {
    problems.push("admin.pinDialogTimeoutSeconds must be 0 or more");
  }
  if (!/^\d+$/.test(config.admin.pin)) {
    problems.push("admin.pin must contain digits only");
  }
  if (problems.length > 0) {
    console.error(
      `[Config] src/config.ts has errors:\n - ${problems.join("\n - ")}`,
    );
  }
  return config;
};
