import { Card, CardBody, CardHeader } from "@heroui/react";
import {
  CrButton,
  CrMuteButton,
  CrSerialText,
  CrSlider,
  CrToggle,
} from "../core/components";
import { joinMap } from "../joins";

export default function ContentMain() {
  const { townhall, audio, presentation } = joinMap;

  return (
    <div className="grid h-[calc(100vh-200px)] grid-cols-3 gap-6 p-6">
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
        <CardHeader className="text-lg font-semibold">Lautstärke</CardHeader>
        <CardBody className="flex-row items-center justify-center gap-8">
          <CrSlider
            join={audio.volume}
            aria-label="Lautstärke"
            orientation="vertical"
            className="h-64"
          />
          <div className="flex flex-col gap-4">
            <CrMuteButton join={audio.speakerMute} device="speaker" size="lg" />
            <CrMuteButton
              join={audio.microphoneMute}
              device="microphone"
              size="lg"
            />
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="text-lg font-semibold">Einstellungen</CardHeader>
        <CardBody className="gap-4">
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
