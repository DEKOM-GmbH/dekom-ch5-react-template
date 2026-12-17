import type { DigitalJoin } from "../joins";
import { useDigitalJoin } from "../joins/useJoins";
import { useConnectionState } from "../xpanel/connectionStore";

export interface SystemStatusJoins {
  controlSystemOffline: DigitalJoin;
  processorReady: DigitalJoin;
}

/**
 * Tells if the panel can reach the processor, and if the processor program runs.
 * - Touch panel: the firmware sets Csig.Control_Systems_Offline_fb.
 * - XPanel in a browser: the CIP connection from WebXPanel.
 * - Emulator: always online. processorReady comes from the scenario.
 */
export function useSystemStatus(joins: SystemStatusJoins) {
  const connection = useConnectionState();
  const offlineFromPanel = useDigitalJoin(joins.controlSystemOffline).value;
  const processorReady = useDigitalJoin(joins.processorReady).value;

  const isOffline =
    !connection.isEmulator &&
    (offlineFromPanel ||
      (connection.isWebXPanelActive && !connection.isCipConnected));

  return {
    isOffline,
    isProcessorStarting: !isOffline && !processorReady,
  };
}
