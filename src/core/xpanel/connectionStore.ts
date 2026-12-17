// Connection state of the XPanel (browser / Crestron One without a panel).
// On a real touch panel, WebXPanel is not active. The panel firmware controls the
// connection and reports it with the Csig.Control_Systems_Offline_fb join.

import { useSyncExternalStore } from "react";

export interface ConnectionState {
  /** True when this page runs as XPanel in a browser (not on a panel, not in the emulator) */
  isWebXPanelActive: boolean;
  /** True when the page runs with the CrComLib emulator (npm run dev:emu) */
  isEmulator: boolean;
  isWebSocketConnected: boolean;
  /** The CIP connection to the processor program. This is the important connection. */
  isCipConnected: boolean;
  /** The config.xpanel entry in use, for example "site" or "office" */
  environmentName: string;
  /** The reason for the selection of that entry */
  environmentReason: string;
  host: string;
  ipId: string;
  /** All IPIDs of this environment. If there are two or more, the IPID picker shows. */
  availableIpIds: string[];
  /** The last error from WebXPanel, for the dev badge and the log */
  lastError: string | undefined;
}

let connectionState: ConnectionState = {
  isWebXPanelActive: false,
  isEmulator: import.meta.env.MODE === "emulator",
  isWebSocketConnected: false,
  isCipConnected: false,
  environmentName: "",
  environmentReason: "",
  host: "",
  ipId: "",
  availableIpIds: [],
  lastError: undefined,
};

const listeners = new Set<() => void>();

export function readConnectionState(): ConnectionState {
  return connectionState;
}

export function updateConnectionState(changes: Partial<ConnectionState>) {
  connectionState = { ...connectionState, ...changes };
  for (const notify of listeners) notify();
}

export function listenToConnectionState(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Renders again each time the XPanel connection changes */
export function useConnectionState(): ConnectionState {
  return useSyncExternalStore(
    listenToConnectionState,
    readConnectionState,
    readConnectionState,
  );
}
