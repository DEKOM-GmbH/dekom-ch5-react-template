export interface XPanelEnvironment {
  /** Processor IP or host name */
  host: string;
  /** One or more IPIDs. More than one shows the IPID picker on XPanel. */
  ipIds: string[];
  roomId?: string;
  /** Websocket token from the processor (`websocketTokenGenerate`); empty = processor login */
  authToken?: string;
  /** Dev server only: pick this environment automatically when the page is opened on this host name */
  whenOpenedOnHost?: string;
}

export interface ProjectConfig {
  project: {
    name: string;
    /** Path below public/, e.g. "./assets/logo.png" */
    logo: string;
  };
  xpanel: {
    /** The real site. Every production build uses this, always. */
    site: XPanelEnvironment;
    /**
     * Dev server only. Wrap the object in `import.meta.env.DEV ? { ... } : {}`
     * so these hosts and tokens never end up in a .ch5z.
     */
    development: Record<string, XPanelEnvironment>;
  };
  admin: {
    /** PIN for the admin pages, checked on the panel */
    pin: string;
  };
  ui: {
    /** Root font size in px; scales every rem-based size */
    rootFontSize: number;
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
  if (!/^\d+$/.test(config.admin.pin)) {
    problems.push("admin.pin must contain digits only");
  }
  if (problems.length > 0) {
    console.error(
      `[Config] src/config.ts has problems:\n - ${problems.join("\n - ")}`,
    );
  }
  return config;
};
