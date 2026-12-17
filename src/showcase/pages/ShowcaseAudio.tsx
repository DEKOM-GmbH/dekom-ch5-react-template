import { Minus, Plus } from "../components/symbols";
import {
  CrButton,
  CrLevelMeter,
  CrMuteButton,
  CrRotaryKnob,
  CrSerialText,
  CrSlider,
} from "../../core/components";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { audio } = showcaseJoinMap;

/** Converts 0..65535 to a dB label. Audio technicians read a fader in this unit. */
const formatDecibel = (value: number) => {
  if (value <= 0) return "-∞";
  const decibel = Math.round(((value / 65535) * 70 - 60) * 10) / 10;
  return `${decibel > 0 ? "+" : ""}${decibel} dB`;
};

/** Bass/treble: shows 0..65535 as -12..+12 dB */
const formatTone = (value: number) => {
  const decibel = Math.round((value / 65535) * 24 - 12);
  return `${decibel > 0 ? "+" : ""}${decibel} dB`;
};

export default function ShowcaseAudio() {
  return (
    <ShowcasePage
      title="Audio"
      intro="Fader, Pegel und Drehregler. Pegel und Kanalnamen kommen im Emulator live vom „Prozessor“."
    >
      <ShowcaseSection
        title="Mischpult"
        description="Sechs Kanäle mit Name (Serial), Fader, Pegelanzeige und Mute. Fader senden höchstens alle 100 ms."
        className="col-span-2"
        joins={{
          Fader: audio.channelFaders,
          Mute: audio.channelMutes,
          Pegel: audio.channelLevels,
          Namen: audio.channelNames,
        }}
        code={`{joinMap.mixer.faders.map((fader, index) => (
  <div key={fader.name}>
    <CrSerialText join={joinMap.mixer.names[index]} />
    <CrLevelMeter join={joinMap.mixer.levels[index]} />
    <CrSlider join={fader} orientation="vertical" />
    <CrMuteButton join={joinMap.mixer.mutes[index]} device="microphone" />
  </div>
))}`}
      >
        <div className="flex justify-between gap-2 rounded-xl bg-zinc-900 p-4 text-zinc-100">
          {audio.channelFaders.map((fader, index) => (
            <div
              key={fader.name}
              className="flex w-28 flex-col items-center gap-3"
            >
              <CrSerialText
                join={audio.channelNames[index]}
                fallback={`Kanal ${index + 1}`}
                className="h-5 truncate text-sm font-medium"
              />
              <div className="flex h-56 gap-3">
                <CrLevelMeter
                  join={audio.channelLevels[index]}
                  segments={20}
                  className="w-2.5"
                />
                <CrSlider
                  join={fader}
                  aria-label={`Kanal ${index + 1}`}
                  orientation="vertical"
                  showTooltip={false}
                  hideValue
                  color="foreground"
                  classNames={{ track: "bg-zinc-700" }}
                />
              </div>
              <CrMuteButton
                join={audio.channelMutes[index]}
                device="microphone"
                iconSize={24}
              />
            </div>
          ))}
          <div className="mx-2 w-px bg-zinc-700" />
          <div className="flex w-36 flex-col items-center gap-3">
            <span className="h-5 text-sm font-semibold">Master</span>
            <div className="flex h-56 gap-3">
              <CrLevelMeter
                join={audio.masterLevelLeft}
                segments={20}
                className="w-2.5"
              />
              <CrLevelMeter
                join={audio.masterLevelRight}
                segments={20}
                className="w-2.5"
              />
              <CrSlider
                join={audio.masterVolume}
                aria-label="Master"
                orientation="vertical"
                getTooltipValue={(value) => formatDecibel(Number(value))}
                color="primary"
                classNames={{ track: "bg-zinc-700" }}
              />
            </div>
            <CrMuteButton
              join={audio.masterMute}
              device="speaker"
              iconSize={24}
            />
          </div>
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Drehregler"
        description="Bass und Höhen, Sollwerte, Gain: drehen statt schieben. Formatierung frei wählbar."
        joins={{ Bass: audio.bass, Höhen: audio.treble }}
        code={`<CrRotaryKnob
  join={joinMap.audio.bass}
  label="Bass"
  formatValue={(value) => \`\${Math.round((value / 65535) * 24 - 12)} dB\`}
/>`}
        bodyClassName="flex-row justify-around"
      >
        <CrRotaryKnob join={audio.bass} label="Bass" formatValue={formatTone} />
        <CrRotaryKnob
          join={audio.treble}
          label="Höhen"
          formatValue={formatTone}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Lauter / Leiser halten"
        description="Momentary-Buttons: der Prozessor rampt, solange gedrückt wird. Daneben der Pegel als Balken."
        joins={{
          Lauter: audio.volumeUp,
          Leiser: audio.volumeDown,
          Lautstärke: audio.masterVolume,
        }}
        code={`<CrButton join={joinMap.audio.volumeDown} isIconOnly>-</CrButton>
<CrLevelMeter join={joinMap.audio.volume} orientation="horizontal" segments={24} />
<CrButton join={joinMap.audio.volumeUp} isIconOnly>+</CrButton>`}
        bodyClassName="flex-row items-center gap-4"
      >
        <CrButton
          join={audio.volumeDown}
          isIconOnly
          size="lg"
          className="size-16"
          aria-label="Leiser"
        >
          <Minus />
        </CrButton>
        <CrLevelMeter
          join={audio.masterVolume}
          orientation="horizontal"
          segments={24}
          warningFrom={0.8}
          clipFrom={0.95}
          className="h-10 flex-1"
        />
        <CrButton
          join={audio.volumeUp}
          isIconOnly
          size="lg"
          className="size-16"
          aria-label="Lauter"
        >
          <Plus />
        </CrButton>
      </ShowcaseSection>
    </ShowcasePage>
  );
}
