// Where `npm run deploy` sends the .ch5z, with the login of each device.
//
// This file is on purpose NOT part of src/config.ts: nothing in here is
// bundled into the .ch5z, so the panel and processor logins stay in git and
// never end up on a panel or in an XPanel that anyone can download.
//
//   npm run deploy                  list the devices
//   npm run deploy -- xpanel        one device
//   npm run deploy -- xpanel panel  several
//   npm run deploy -- --all         every device
//
// target: "touchscreen" (TSW/TS panels) or "controlsystem" (XPanel on the processor)
// username / password empty: ch5-cli asks for them.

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
      // Extra upload step against sporadic "Permission denied" on panels
      slowMode: true,
    },
  },
};
