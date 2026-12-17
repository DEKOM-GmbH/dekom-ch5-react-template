import { useConnectionState } from "../xpanel/connectionStore";

/**
 * Small corner badge on the dev server. It shows the processor, the IPID and the connection state.
 * Production builds do not show it (the caller checks import.meta.env.DEV).
 */
export function DevelopmentBadge() {
  const connection = useConnectionState();

  const statusColor = connection.isEmulator
    ? "bg-secondary"
    : connection.isCipConnected
      ? "bg-success"
      : "bg-danger";

  const text = connection.isEmulator
    ? "Emulator"
    : connection.isWebXPanelActive
      ? `${connection.environmentName} · ${connection.host} · ${connection.ipId}`
      : `${connection.environmentName} · Panel`;

  return (
    <div
      title={connection.environmentReason}
      className="pointer-events-none fixed bottom-1 left-1 z-[200] flex items-center gap-1.5 rounded-full bg-black/80 px-2.5 py-0.5 font-mono text-[11px] text-white"
    >
      <span className={`size-2 rounded-full ${statusColor}`} />
      {text}
      {connection.lastError ? ` · ${connection.lastError}` : ""}
    </div>
  );
}
