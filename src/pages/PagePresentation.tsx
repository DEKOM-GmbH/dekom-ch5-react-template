import { Card, CardBody, CardHeader } from "@heroui/react";
import {
  CrButton,
  CrMuteButton,
  CrSerialText,
  CrToggle,
} from "../core/components";
import { joinMap } from "../joins";

/** Page 100 */
export default function PagePresentation() {
  const { townhall, audio, presentation } = joinMap;

  return (
    <div className="grid grid-cols-2 gap-6 p-6">
      <Card>
        <CardHeader className="text-lg font-semibold">
          Townhall-Modus
        </CardHeader>
        <CardBody className="gap-4">
          <CrButton join={townhall.mtr} size="lg" className="h-20">
            MTR
          </CrButton>
          <CrButton
            join={townhall.directPresentation}
            size="lg"
            className="h-20"
          >
            Direkte Präsentation
          </CrButton>
          <p className="text-sm text-stone-500">
            Aktive Quelle:{" "}
            <CrSerialText join={presentation.sourceName} fallback="–" />
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="text-lg font-semibold">Einstellungen</CardHeader>
        <CardBody className="gap-6">
          <div className="flex items-center gap-4">
            <CrMuteButton
              join={audio.microphoneMute}
              device="microphone"
              size="lg"
            />
            <span className="text-lg">Mikrofone</span>
          </div>
          <CrToggle
            onJoin={audio.echoCancellationOn}
            offJoin={audio.echoCancellationOff}
          >
            Echounterdrückung
          </CrToggle>
        </CardBody>
      </Card>
    </div>
  );
}
