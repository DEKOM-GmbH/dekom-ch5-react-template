import { Select, SelectItem } from "@heroui/react";
import { strings } from "../../strings";
import { useConnectionState } from "./connectionStore";
import { storeIpId } from "./ipIdStorage";

/**
 * Lets an XPanel user choose between the IPIDs of the current environment.
 * Shown only on XPanel and only when the environment lists more than one IPID.
 * Changing it reloads the page, because WebXPanel cannot reconnect with a new IPID.
 */
export function XPanelIpIdPicker({ className }: { className?: string }) {
  const connection = useConnectionState();
  if (!connection.isWebXPanelActive || connection.availableIpIds.length < 2) {
    return null;
  }

  return (
    <Select
      aria-label={strings.xpanel.ipIdPickerLabel}
      label={strings.xpanel.ipIdPickerLabel}
      size="sm"
      className={className ?? "w-32"}
      selectedKeys={[connection.ipId]}
      disallowEmptySelection
      onSelectionChange={(selection) => {
        const chosenIpId = [...selection][0];
        if (typeof chosenIpId !== "string" || chosenIpId === connection.ipId) {
          return;
        }
        storeIpId(connection.environmentName, chosenIpId);
        window.location.reload();
      }}
    >
      {connection.availableIpIds.map((ipId) => (
        <SelectItem key={ipId}>{ipId}</SelectItem>
      ))}
    </Select>
  );
}
