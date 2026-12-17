// This file tells `npm run deploy` where to send the .ch5z. It also holds the login of each device.
//
// This file is intentionally NOT part of src/config.ts. The .ch5z bundle does not
// contain this file. Thus, the panel and processor logins stay in git. They do not
// go onto a panel or into an XPanel that all persons can download.
//
//   npm run deploy                  shows the list of devices
//   npm run deploy -- xpanel        deploys to one device
//   npm run deploy -- xpanel panel  deploys to two or more devices
//   npm run deploy -- --all         deploys to all devices
//
// target: "touchscreen" (TSW/TS panels) or "controlsystem" (XPanel on the processor)
// If username and password are empty, ch5-cli asks for them.

/** @type {import("./scripts/deploy.mjs").DeployConfig} */
export default {
  devices: {
    xpanel: {
      title: "XPanel auf dem Prozessor",
      host: "0.0.0.0",
      target: "controlsystem",
      username: "",
      password: "",
    },
    panel: {
      title: "Touchpanel",
      host: "0.0.0.0",
      target: "touchscreen",
      username: "",
      password: "",
      // Adds an upload step. This prevents the occasional "Permission denied" error on panels.
      slowMode: true,
    },
  },
};
