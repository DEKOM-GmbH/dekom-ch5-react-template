import { strings } from "../../strings";
import { FullScreenMessage } from "./FullScreenMessage";
import { useSystemStatus, type SystemStatusJoins } from "./useSystemStatus";

/**
 * Covers the UI while the processor is offline. It also covers the UI while the processor
 * is online but its program is not ready. If both are true, the overlay shows "offline".
 */
export function SystemStatusOverlay({ joins }: { joins: SystemStatusJoins }) {
  const { isOffline, isProcessorStarting } = useSystemStatus(joins);

  if (isOffline) {
    return (
      <FullScreenMessage
        title={strings.offline.title}
        hint={strings.offline.hint}
      />
    );
  }
  if (isProcessorStarting) {
    return (
      <FullScreenMessage
        title={strings.processorStarting.title}
        hint={strings.processorStarting.hint}
      />
    );
  }
  return null;
}
