// What the fake processor does in `npm run dev:emu`.
// Written against the same joinMap as the UI, so a renamed join can't drift apart.
import type { IEmulatorCue, IEmulatorScenario } from "@crestron/ch5-crcomlib";
import {
  followAnalog,
  onAnalogChange,
  onPress,
  rampAnalog,
  selectOneDigital,
  setAnalog,
  setDigital,
  startAnalog,
  startDigital,
  startSerial,
  toggleDigital,
  type DelayedEvent,
} from "./core/emulator";
import { digitalJoin } from "./core/joins";
import { joinMap } from "./joins";

const {
  system,
  power,
  pages,
  navigation,
  townhall,
  audio,
  room,
  presentation,
} = joinMap;

/** Pulsed by a delayed event when the fake start-up is done */
const startupFinished = digitalJoin("emulator.startupFinished");
const startupDurationMs = 3000;

const allPages = [pages.start, pages.mode, pages.audio];
const townhallModes = [townhall.mtr, townhall.directPresentation];

const powerCues: IEmulatorCue[] = [
  // "System einschalten": spinner on, progress runs for 3 seconds
  onPress(power.start, [
    setDigital(power.starting, true),
    rampAnalog(power.startupProgress, {
      from: 0,
      to: 65535,
      durationMs: startupDurationMs,
    }),
  ]),
  // Start-up done: spinner off, progress reset, main page
  onPress(startupFinished, [
    setDigital(power.starting, false),
    setAnalog(power.startupProgress, 0),
    selectOneDigital(pages.mode, allPages),
  ]),
  // Shutdown confirmed: everything off, back to the start page
  onPress(power.shutdown, [
    selectOneDigital(pages.start, allPages),
    setDigital(townhall.mtr, false),
    setDigital(townhall.directPresentation, false),
  ]),
];

const navigationCues: IEmulatorCue[] = [
  onPress(pages.mode, [selectOneDigital(pages.mode, allPages)]),
  onPress(pages.audio, [
    selectOneDigital(pages.audio, allPages),
    // Fake a level meter filling up when the audio page opens
    rampAnalog(audio.level, { from: 0, to: 45000, durationMs: 1500 }),
  ]),
  onPress(navigation.back, [selectOneDigital(pages.start, allPages)]),
];

const townhallCues: IEmulatorCue[] = townhallModes.map((mode) =>
  onPress(mode, [selectOneDigital(mode, townhallModes)]),
);

const audioCues: IEmulatorCue[] = [
  onAnalogChange(audio.volume, [followAnalog(audio.volume)]),
  onPress(audio.microphoneMute, [toggleDigital(audio.microphoneMute)]),
  onPress(audio.speakerMute, [toggleDigital(audio.speakerMute)]),
  onPress(audio.echoCancellationOn, [
    setDigital(audio.echoCancellationOn, true),
  ]),
  onPress(audio.echoCancellationOff, [
    setDigital(audio.echoCancellationOn, false),
  ]),
];

export const emulatorScenario: IEmulatorScenario = {
  // Processor state right after boot: program running, start page visible
  onStart: [
    startDigital(system.processorReady, true),
    startDigital(pages.start, true),
    startDigital(pages.mode, false),
    startDigital(pages.audio, false),
    startDigital(power.starting, false),
    startAnalog(power.startupProgress, 0),
    startAnalog(audio.volume, 32768),
    startAnalog(audio.level, 0),
    startDigital(audio.echoCancellationOn, true),
    startSerial(room.title, "Besprechungsraum 4.12"),
    startSerial(presentation.sourceName, "Laptop HDMI"),
  ],
  cues: [...powerCues, ...navigationCues, ...townhallCues, ...audioCues],
};

export const emulatorDelayedEvents: DelayedEvent[] = [
  {
    whenDigitalStateTurnsOn: power.starting,
    delayMs: startupDurationMs + 300,
    thenPulseEvent: startupFinished.name,
  },
];
