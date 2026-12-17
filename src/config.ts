// All the settings that are different in each project, in one file.
import { defineProjectConfig } from "./core/config/defineProjectConfig";

export const projectConfig = defineProjectConfig({
  project: {
    name: "DEKOM CH5 React Template",
    logo: "./assets/dekom-logo.png",
  },

  xpanel: {
    // The real site. All production builds (npm run build / compile) use this entry.
    site: { host: "0.0.0.0", ipIds: ["0x03"], roomId: "", authToken: "" },

    // Only for `npm run dev`. The DEV check removes these entries from production builds.
    // To select one, put VITE_XPANEL_ENVIRONMENT=<name> in your own .env.local.
    // Or use `whenOpenedOnHost`: it selects the entry from the address of the dev server.
    development: import.meta.env.DEV
      ? {
          office: { host: "0.0.0.0", ipIds: ["0x03", "0x04"], authToken: "" },
          // homeOffice: { host: "192.168.178.121", ipIds: ["0x03"], authToken: "" },
        }
      : {},
  },

  admin: {
    // Fallback PIN. The processor can send its own PIN on serial 6 (joinMap.admin.processorPin).
    pin: "1111",
    pinDialogTimeoutSeconds: 30,
  },

  ui: {
    // Usual values: 16 (XPanel on a desktop) to 20 (10" panels)
    rootFontSize: 20,
    // "light" or "dark" at the first start. Each panel keeps the setting of the switch in the top bar.
    theme: "light",
    showThemeToggle: true,
  },
});
