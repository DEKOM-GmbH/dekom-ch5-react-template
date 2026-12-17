// Starts the XPanel connection one time, before React renders (main.tsx calls it).
// It does nothing on a touch panel, in Crestron One container mode or in the emulator.

import type { ProjectConfig } from "../config/defineProjectConfig";
import { updateConnectionState } from "./connectionStore";
import { readStoredIpId } from "./ipIdStorage";
import { selectXPanelEnvironment } from "./selectXPanelEnvironment";

let hasStarted = false;

const describeDetail = (event: Event) =>
  JSON.stringify((event as CustomEvent).detail ?? {});

export function startWebXPanel(xpanelConfig: ProjectConfig["xpanel"]) {
  if (hasStarted) return;
  hasStarted = true;

  const selected = selectXPanelEnvironment(xpanelConfig);
  const ipId = readStoredIpId(selected.name, selected.environment.ipIds);
  updateConnectionState({
    environmentName: selected.name,
    environmentReason: selected.reason,
    host: selected.environment.host,
    ipId,
    availableIpIds: selected.environment.ipIds,
  });

  if (import.meta.env.MODE === "emulator") {
    console.info(
      "[XPanel] Emulator mode: there is no connection to a processor.",
    );
    return;
  }

  const { WebXPanel, WebXPanelEvents, isActive } =
    window.WebXPanel.getWebXPanel(!window.WebXPanel.runsInContainerApp());

  updateConnectionState({ isWebXPanelActive: isActive });
  if (!isActive) return; // Touch panel or Crestron One: the firmware makes the connection

  const connectionSettings = {
    host: selected.environment.host,
    ipId,
    roomId: selected.environment.roomId ?? "",
    authToken: selected.environment.authToken ?? "",
  };
  console.info(
    `[XPanel] Environment "${selected.name}" (${selected.reason}): ${connectionSettings.host} IPID ${ipId}`,
  );

  const on = (eventName: string, handler: (event: Event) => void) =>
    window.addEventListener(eventName, handler);

  on(WebXPanelEvents.CONNECT_WS, () => {
    console.info("[XPanel] Websocket connected");
    updateConnectionState({ isWebSocketConnected: true, lastError: undefined });
  });
  on(WebXPanelEvents.DISCONNECT_WS, (event) => {
    console.warn(`[XPanel] Websocket lost: ${describeDetail(event)}`);
    updateConnectionState({
      isWebSocketConnected: false,
      isCipConnected: false,
    });
  });
  on(WebXPanelEvents.ERROR_WS, (event) => {
    console.error(`[XPanel] Websocket error: ${describeDetail(event)}`);
    updateConnectionState({ lastError: "Websocket-Fehler" });
  });
  on(WebXPanelEvents.CONNECT_CIP, () => {
    console.info("[XPanel] CIP connected");
    updateConnectionState({ isCipConnected: true, lastError: undefined });
  });
  on(WebXPanelEvents.DISCONNECT_CIP, (event) => {
    console.warn(`[XPanel] CIP lost: ${describeDetail(event)}`);
    updateConnectionState({ isCipConnected: false });
  });
  on(WebXPanelEvents.AUTHENTICATION_FAILED, (event) => {
    console.error(`[XPanel] Authentication failed: ${describeDetail(event)}`);
    updateConnectionState({ lastError: "Authentifizierung fehlgeschlagen" });
  });
  on(WebXPanelEvents.NOT_AUTHORIZED, (event) => {
    const redirectTo = (event as CustomEvent<{ redirectTo?: string }>).detail
      ?.redirectTo;
    console.warn(`[XPanel] Not authorized. The page goes to ${redirectTo}`);
    if (redirectTo) window.location.href = redirectTo;
  });

  WebXPanel.initialize(connectionSettings);
}
