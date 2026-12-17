import { Card, CardBody, CardHeader } from "@heroui/react";
import {
  CrLevelMeter,
  CrMuteButton,
  CrSerialText,
  CrSlider,
  CrToggle,
} from "../core/components";
import { useDigitalJoin } from "../core/joins";
import { joinMap } from "../joins";
import { strings } from "../strings";

const { audio, microphones } = joinMap;

/** One microphone: name, level meter next to the fader, mute below the fader */
function MicrophoneChannel({ index }: { index: number }) {
  const isMuted = useDigitalJoin(microphones.mutes[index]).value;

  return (
    <div className="flex h-full flex-col items-center gap-4 rounded-2xl bg-default-100 px-6 py-5">
      <CrSerialText
        join={microphones.names[index]}
        fallback={`Mikrofon ${index + 1}`}
        className="text-lg font-semibold"
      />
      <div className="flex min-h-0 flex-1 gap-4">
        <CrLevelMeter
          join={microphones.levels[index]}
          className={`w-4 ${isMuted ? "opacity-30" : ""}`}
        />
        <CrSlider
          join={microphones.faders[index]}
          aria-label={`Pegel ${index + 1}`}
          orientation="vertical"
          showTooltip={false}
          className="h-full"
        />
      </div>
      <CrMuteButton
        join={microphones.mutes[index]}
        device="microphone"
        size="lg"
      />
    </div>
  );
}

/** Page 200: microphone levels and mutes, and the settings for the full room */
export default function PageMicrophones() {
  return (
    <div className="flex h-full gap-6 p-6">
      <Card className="flex-1">
        <CardHeader className="px-6 text-lg font-semibold">
          {strings.microphonesPage.title}
        </CardHeader>
        <CardBody className="grid grid-cols-4 gap-4 px-6 pb-6">
          {microphones.faders.map((fader, index) => (
            <MicrophoneChannel key={fader.name} index={index} />
          ))}
        </CardBody>
      </Card>

      <Card className="w-80">
        <CardHeader className="px-6 text-lg font-semibold">
          {strings.microphonesPage.room}
        </CardHeader>
        <CardBody className="gap-8 px-6">
          <div className="flex items-center gap-4">
            <CrMuteButton
              join={audio.microphonesMute}
              device="microphone"
              size="lg"
              className="size-20"
              iconSize={40}
            />
            <span className="text-lg">{strings.microphonesPage.muteAll}</span>
          </div>
          <CrToggle
            onJoin={audio.echoCancellationOn}
            offJoin={audio.echoCancellationOff}
          >
            {strings.microphonesPage.echoCancellation}
          </CrToggle>
        </CardBody>
      </Card>
    </div>
  );
}
