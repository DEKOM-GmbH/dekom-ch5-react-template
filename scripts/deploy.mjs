// npm run deploy: uploads archive/<name>.ch5z to the devices in deploy.config.js.
// Run `npm run compile` first. This script uploads only the file that is in archive/.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import deployConfig from "../deploy.config.js";

/**
 * @typedef {object} DeployDevice
 * @property {string} title
 * @property {string} host
 * @property {"touchscreen" | "controlsystem"} target
 * @property {string} [username]
 * @property {string} [password]
 * @property {boolean} [slowMode]
 *
 * @typedef {object} DeployConfig
 * @property {Record<string, DeployDevice>} devices
 */

const allowedTargets = ["touchscreen", "controlsystem"];
const { name: projectName } = JSON.parse(readFileSync("package.json", "utf8"));
const archivePath = `archive/${projectName}.ch5z`;
const devices = deployConfig.devices;
const requestedNames = process.argv.slice(2);

function listDevices() {
  console.log("Devices in deploy.config.js:\n");
  for (const [deviceName, device] of Object.entries(devices)) {
    const login = device.username ? "login is saved" : "asks for the login";
    console.log(
      `  ${deviceName.padEnd(16)} ${device.target.padEnd(14)} ${device.host.padEnd(16)} ${device.title} (${login})`,
    );
  }
  console.log(
    "\nUse: npm run deploy -- <name> [<name> ...]   or   npm run deploy -- --all",
  );
}

if (requestedNames.length === 0) {
  listDevices();
  process.exit(0);
}

const deviceNames = requestedNames.includes("--all")
  ? Object.keys(devices)
  : requestedNames;

const unknownNames = deviceNames.filter((deviceName) => !devices[deviceName]);
if (unknownNames.length > 0) {
  console.error(
    `✖ This device is not in deploy.config.js: ${unknownNames.join(", ")}\n`,
  );
  listDevices();
  process.exit(1);
}

if (!existsSync(archivePath)) {
  console.error(`✖ ${archivePath} does not exist. Run npm run compile first.`);
  process.exit(1);
}

function deployTo(deviceName) {
  const device = devices[deviceName];
  if (!allowedTargets.includes(device.target)) {
    console.error(
      `✖ ${deviceName}: the target "${device.target}" is not permitted. Use only ${allowedTargets.join(", ")}.`,
    );
    return Promise.resolve(false);
  }
  if (!device.host || device.host === "0.0.0.0") {
    console.error(`✖ ${deviceName}: the host is not set in deploy.config.js`);
    return Promise.resolve(false);
  }

  const cliArguments = [
    "ch5-cli",
    "deploy",
    "-H",
    device.host,
    "-t",
    device.target,
    ...(device.slowMode ? ["--slow-mode"] : []),
    // If there is no saved login, ch5-cli asks for it
    ...(device.username ? [] : ["-p"]),
    archivePath,
  ];
  // ch5-cli reads a saved login from these variables (only for this process)
  const environment = device.username
    ? {
        ...process.env,
        CH5CLI_DEPLOY_USER: device.username,
        CH5CLI_DEPLOY_PW: device.password ?? "",
      }
    : process.env;

  console.log(
    `\n→ ${deviceName}: ${device.title} (${device.target}, ${device.host})`,
  );
  return new Promise((resolve) => {
    const child = spawn("npx", cliArguments, {
      stdio: "inherit",
      env: environment,
      shell: process.platform === "win32",
    });
    child.on("close", (exitCode) => resolve(exitCode === 0));
    child.on("error", () => resolve(false));
  });
}

const failedDevices = [];
// Upload to one device at a time. Parallel SFTP uploads to the same processor fail.
for (const deviceName of deviceNames) {
  if (!(await deployTo(deviceName))) failedDevices.push(deviceName);
}

if (failedDevices.length > 0) {
  console.error(`\n✖ The deploy failed for: ${failedDevices.join(", ")}`);
  process.exit(1);
}
console.log(`\n✔ Deployed ${archivePath} to ${deviceNames.join(", ")}`);
