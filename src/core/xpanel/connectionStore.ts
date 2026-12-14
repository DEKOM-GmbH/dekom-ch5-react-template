// Connection state of the XPanel (browser / Crestron One without a panel).
// On a real touch panel WebXPanel is not active: the panel firmware handles the
// connection and reports it with the Csig.Control_Systems_Offline_fb join.

import { useSyncExternalStore } from "react";

export interface ConnectionState {
  /** True when this page runs as XPanel in a browser (not on a panel, not in the emulator) */
  isWebXPanelActive: boolean;
  /** True when running against the CrComLib emulator (npm run dev:emu) */
  isEmulator: boolean;
  isWebSocketConnected: boolean;
  /** The CIP connection to the processor program, the one that matters */
  isCipConnected: boolean;
  /** Which config.xpanel entry is used, e.g. "site" or "office" */
  environmentName: string;
  /** Why that entry was chosen */
  environmentReason: string;
  host: string;
  ipId: string;
  /** All IPIDs of this environment; more than one shows the IPID picker */
  availableIpIds: string[];
  /** Last error from WebXPanel, for the dev badge and the log */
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

/** Re-renders whenever the XPanel connection changes */
export function useConnectionState(): ConnectionState {
  return useSyncExternalStore(
    listenToConnectionState,
    readConnectionState,
    readConnectionState,
  );
}
