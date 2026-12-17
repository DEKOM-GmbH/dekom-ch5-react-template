import { Button } from "@heroui/react";
import { useState } from "react";
import { CrButton } from "../../core/components";
import { ShutdownDialog } from "../../core/overlays";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { overlays } = showcaseJoinMap;

export default function ShowcaseOverlays() {
  const [isShutdownOpen, setShutdownOpen] = useState(false);

  return (
    <ShowcasePage
      title="Overlays"
      intro="Zustände, die der Prozessor dem Panel aufzwingt. Jeder Button löst sie im Emulator für ein paar Sekunden aus."
    >
      <ShowcaseSection
        title="Prozessor startet neu"
        description="processorReady (digital 4) geht auf Low: das echte Overlay aus der App erscheint, bis der Prozessor wieder bereit ist."
        joins={{ Auslösen: overlays.simulateProcessorRestart }}
        code={`// App.tsx of each project already contains this:
<SystemStatusOverlay joins={joinMap.system} />`}
      >
        <CrButton
          join={overlays.simulateProcessorRestart}
          size="lg"
          className="h-16"
        >
          Neustart simulieren (3 s)
        </CrButton>
      </ShowcaseSection>

      <ShowcaseSection
        title="Feueralarm"
        description="Rot, pulsierend, nicht wegklickbar. Nur der Prozessor hebt ihn auf."
        joins={{
          Alarm: overlays.fireAlarm,
          Auslösen: overlays.triggerFireAlarm,
        }}
        code={`<JoinOverlay
  join={joinMap.alarms.fire}
  tone="danger"
  icon={FireIcon}
  title="Feueralarm"
  hint="Bitte verlassen Sie das Gebäude über die gekennzeichneten Fluchtwege."
/>`}
      >
        <CrButton
          join={overlays.triggerFireAlarm}
          color="danger"
          size="lg"
          className="h-16"
        >
          Alarm auslösen (4 s)
        </CrButton>
      </ShowcaseSection>

      <ShowcaseSection
        title="Raum kombiniert"
        description="Ruhiger Hinweis auf dem Panel des Nebenraums, solange die Räume verbunden sind."
        joins={{
          Kombiniert: overlays.roomCombined,
          Auslösen: overlays.triggerRoomCombined,
        }}
        code={`<JoinOverlay
  join={joinMap.room.combinedWithNeighbour}
  icon={Link01Icon}
  title="Raum ist kombiniert"
  hint="Bitte das Panel in Raum A verwenden."
/>`}
      >
        <CrButton
          join={overlays.triggerRoomCombined}
          color="secondary"
          size="lg"
          className="h-16"
        >
          Kombinieren simulieren (4 s)
        </CrButton>
      </ShowcaseSection>

      <ShowcaseSection
        title="Meldung vom Prozessor"
        description="Jeder neue Text auf einem Serial-Join wird zum Toast: Wartung, Fehler, Hinweise."
        joins={{ Text: overlays.message, Auslösen: overlays.triggerMessage }}
        code={`<SerialJoinToasts join={joinMap.system.message} title="Hinweis" />`}
      >
        <CrButton join={overlays.triggerMessage} size="lg" className="h-16">
          Meldung senden
        </CrButton>
      </ShowcaseSection>

      <ShowcaseSection
        title="Ausschalten bestätigen"
        description="Der Dialog aus der Kopfleiste; hier pulst er nur einen Demo-Join."
        joins={{ Ausschalten: overlays.showcaseShutdown }}
        code={`<ShutdownDialog
  isOpen={isOpen}
  onOpenChange={setOpen}
  shutdownJoin={joinMap.power.shutdown}
/>`}
      >
        <Button
          size="lg"
          className="h-16"
          onPress={() => setShutdownOpen(true)}
        >
          Dialog öffnen
        </Button>
        <ShutdownDialog
          isOpen={isShutdownOpen}
          onOpenChange={setShutdownOpen}
          shutdownJoin={overlays.showcaseShutdown}
        />
      </ShowcaseSection>
    </ShowcasePage>
  );
}
