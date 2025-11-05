import { addToast } from "@heroui/react";
import { useEffect } from "react";

function AddToastXpanelConnected() {
    addToast({
        title: "Connected",
        description: "Established connection to Control System.",
        color: "success",
    });
}

function AddToastXpanelDisconnected() {
    addToast({
        title: "Disconnected",
        description: "Connection to Control System is lost.",
        color: "danger",
    })
}


export default function CrToastSpawner() {

    useEffect(() => {
        document.addEventListener("cipConnectedEvent", AddToastXpanelConnected)
        document.addEventListener("cipDisconnectedEvent", AddToastXpanelDisconnected)

        return () => {
            document.removeEventListener("cipConnectedEvent", AddToastXpanelConnected);
            document.removeEventListener("cipConnectedEvent", AddToastXpanelDisconnected);

        }
    })

    return (
        <>
        </>
    );
}