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
  type PeriodicAnalogEvent,
} from "./core/emulator";
import { digitalJoin } from "./core/joins";
import { joinMap } from "./joins";
import { pageNumbers } from "./routes";
// showcase:start
import {
  showcaseCues,
  showcaseDelayedEvents,
  showcaseOnStart,
  showcasePeriodicEvents,
} from "./showcase/showcaseScenario";
// showcase:end

const {
  system,
  power,
  navigation,
  townhall,
  audio,
  room,
  presentation,
  admin,
} = joinMap;

/** Emulator-only signals that finish slow work after a delay */
const startupFinished = digitalJoin("emulator.startupFinished");
const shuttingDown = digitalJoin("emulator.shuttingDown");
const shutdownFinished = digitalJoin("emulator.shutdownFinished");
const startupDurationMs = 3000;
const shutdownDurationMs = 2000;

/** The processor shows a page by setting the analog page join */
const showPage = (pageNumber: number) =>
  setAnalog(system.currentPage, pageNumber);

const townhallModes = [townhall.mtr, townhall.directPresentation];

const powerCues: IEmulatorCue[] = [
  // "System einschalten": loading page, progress runs for 3 seconds
  onPress(power.start, [
    showPage(pageNumbers.loading),
    setDigital(power.starting, true),
    rampAnalog(power.startupProgress, {
      from: 0,
      to: 65535,
      durationMs: startupDurationMs,
    }),
  ]),
  // Start-up done: first main page
  onPress(startupFinished, [
    setDigital(power.starting, false),
    setAnalog(power.startupProgress, 0),
    showPage(pageNumbers.presentation),
  ]),
  // Shutdown confirmed: shutdown page, everything off, then the start page
  onPress(power.shutdown, [
    showPage(pageNumbers.shutdown),
    setDigital(shuttingDown, true),
    setDigital(townhall.mtr, false),
    setDigital(townhall.directPresentation, false),
  ]),
  onPress(shutdownFinished, [
    setDigital(shuttingDown, false),
    showPage(pageNumbers.start),
  ]),
];

const navigationCues: IEmulatorCue[] = [
  onPress(navigation.presentation, [showPage(pageNumbers.presentation)]),
  onPress(navigation.audio, [
    showPage(pageNumbers.audio),
    // Fake a level meter filling up when the audio page opens
    rampAnalog(audio.level, { from: 0, to: 45000, durationMs: 1500 }),
  ]),
  onPress(admin.enter, [showPage(pageNumbers.admin)]),
  onPress(admin.leave, [showPage(pageNumbers.presentation)]),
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
  // Processor state right after boot: program running, start page
  onStart: [
    startDigital(system.processorReady, true),
    startAnalog(system.currentPage, pageNumbers.start),
    startDigital(power.starting, false),
    startAnalog(power.startupProgress, 0),
    startAnalog(audio.volume, 32768),
    startAnalog(audio.level, 0),
    startDigital(audio.echoCancellationOn, true),
    startSerial(room.title, "Besprechungsraum 4.12"),
    startSerial(presentation.sourceName, "Laptop HDMI"),
    ...showcaseOnStart, // showcase
  ],
  cues: [
    ...powerCues,
    ...navigationCues,
    ...townhallCues,
    ...audioCues,
    ...showcaseCues, // showcase
  ],
};

export const emulatorDelayedEvents: DelayedEvent[] = [
  {
    whenDigitalStateTurnsOn: power.starting,
    delayMs: startupDurationMs + 300,
    thenPulseEvent: startupFinished.name,
  },
  {
    whenDigitalStateTurnsOn: shuttingDown,
    delayMs: shutdownDurationMs,
    thenPulseEvent: shutdownFinished.name,
  },
  ...showcaseDelayedEvents, // showcase
];

export const emulatorPeriodicEvents: PeriodicAnalogEvent[] = [
  ...showcasePeriodicEvents, // showcase
];
