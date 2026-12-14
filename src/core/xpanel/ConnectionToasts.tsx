import { addToast } from "@heroui/react";
import { useEffect, useRef } from "react";
import { strings } from "../../strings";
import { useConnectionState } from "./connectionStore";

/** Shows a toast whenever the XPanel CIP connection comes up or goes down */
export function ConnectionToasts() {
  const { isCipConnected, isWebXPanelActive } = useConnectionState();
  const previousConnected = useRef(isCipConnected);

  useEffect(() => {
    if (!isWebXPanelActive) return;
    if (previousConnected.current === isCipConnected) return;
    previousConnected.current = isCipConnected;

    addToast(
      isCipConnected
        ? {
            title: strings.connection.connectedTitle,
            description: strings.connection.connectedDescription,
            color: "success",
          }
        : {
            title: strings.connection.disconnectedTitle,
            description: strings.connection.disconnectedDescription,
            color: "danger",
          },
    );
  }, [isCipConnected, isWebXPanelActive]);

  return null;
}
