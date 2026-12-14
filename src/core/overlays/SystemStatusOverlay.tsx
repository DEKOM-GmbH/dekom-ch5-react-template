import { strings } from "../../strings";
import { FullScreenMessage } from "./FullScreenMessage";
import { useSystemStatus, type SystemStatusJoins } from "./useSystemStatus";

/**
 * Covers the UI while the processor is offline, or online but its program
 * has not reported ready yet. Offline wins when both are true.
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
