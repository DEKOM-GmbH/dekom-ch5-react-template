// Everything that changes from project to project, in one place.
import { defineProjectConfig } from "./core/config/defineProjectConfig";

export const projectConfig = defineProjectConfig({
  project: {
    name: "DEKOM CH5 React Template",
    logo: "./assets/dekom-logo.png",
  },

  xpanel: {
    // The real site: every production build (npm run build / compile) uses this.
    site: { host: "0.0.0.0", ipIds: ["0x03"], roomId: "", authToken: "" },

    // Only for `npm run dev`. The DEV check removes these from production builds.
    // Pick one with VITE_XPANEL_ENVIRONMENT=<name> in your own .env.local,
    // or let `whenOpenedOnHost` pick it from the address you open the dev server on.
    development: import.meta.env.DEV
      ? {
          office: { host: "0.0.0.0", ipIds: ["0x03", "0x04"], authToken: "" },
          // homeOffice: { host: "192.168.178.121", ipIds: ["0x03"], authToken: "" },
        }
      : {},
  },

  admin: {
    // Fallback: the processor can send its own PIN on serial 6 (joinMap.admin.processorPin)
    pin: "1111",
    pinDialogTimeoutSeconds: 30,
  },

  ui: {
    // Typical: 16 (XPanel on a desktop) to 20 (10" panels)
    rootFontSize: 20,
    // "light" or "dark" on the first start; the top bar switch is remembered per panel
    theme: "light",
    showThemeToggle: true,
  },
});
