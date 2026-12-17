import { FireIcon, Link01Icon } from "@hugeicons/core-free-icons";
import { JoinOverlay, SerialJoinToasts } from "../core/overlays";
import { showcaseJoinMap } from "./showcaseJoins";

/**
 * The overlays of the demo. The processor controls them. App.tsx mounts them one time,
 * so that they show on all pages. A real project mounts its overlays in the same way.
 */
export default function ShowcaseOverlays() {
  const { overlays } = showcaseJoinMap;

  return (
    <>
      <JoinOverlay
        join={overlays.fireAlarm}
        tone="danger"
        icon={FireIcon}
        title="Brandmeldeanlage aktiv"
        hint="Die Mediensteuerung ist gesperrt. Bitte verlassen Sie das Gebäude über die gekennzeichneten Fluchtwege."
      />
      <JoinOverlay
        join={overlays.roomCombined}
        icon={Link01Icon}
        title="Raum ist zusammengelegt"
        hint="Dieser Raum wird gerade von Besprechungsraum 4.12 aus gesteuert. Bitte das Panel dort verwenden."
      />
      <SerialJoinToasts join={overlays.message} title="Hinweis vom System" />
    </>
  );
}
