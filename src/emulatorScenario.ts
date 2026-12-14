// What the fake processor does in `npm run dev:emu`.
// Written against the same joinMap as the UI, so a renamed join can't drift apart.
import type {
  IEmulatorAction,
  IEmulatorCue,
  IEmulatorScenario,
  TScenarioOnStart,
} from "@crestron/ch5-crcomlib";
import {
  followAnalog,
  followAnalogInto,
  onAnalogChange,
  onPress,
  rampAnalog,
  readEmulatorState,
  selectOneDigital,
  setAnalog,
  setDigital,
  setSerial,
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
  presentation,
  audio,
  microphones,
  room,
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

const sourceNames = ["Laptop HDMI", "ClickShare", "Raum-PC", "Media-Player"];
const sourceHasSignal = [true, true, false, true];
const microphoneNames = ["Decke", "Funk 1", "Funk 2", "Pult"];

/** Display on: feedback high, warm-up runs for 3 seconds */
const switchDisplayOn: IEmulatorAction[] = [
  setDigital(presentation.displayOn, true),
  ...rampAnalog(presentation.displayWarmup, {
    from: 0,
    to: 65535,
    durationMs: 3000,
  }),
];

const switchDisplayOff: IEmulatorAction[] = [
  setDigital(presentation.displayOn, false),
  setAnalog(presentation.displayWarmup, 0),
  ...presentation.sources.map((sourceJoin) => setDigital(sourceJoin, false)),
  setSerial(presentation.activeSourceName, ""),
];

const powerCues: IEmulatorCue[] = [
  // "System einschalten": loading page, progress runs for 3 seconds
  onPress(power.start, [
    showPage(pageNumbers.loading),
    setDigital(power.starting, true),
    ...rampAnalog(power.startupProgress, {
      from: 0,
      to: 65535,
      durationMs: startupDurationMs,
    }),
  ]),
  // Start-up done: display on, first source, first main page
  onPress(startupFinished, [
    setDigital(power.starting, false),
    setAnalog(power.startupProgress, 0),
    ...switchDisplayOn,
    selectOneDigital(presentation.sources[0], presentation.sources),
    setSerial(presentation.activeSourceName, sourceNames[0]),
    showPage(pageNumbers.presentation),
  ]),
  // Shutdown confirmed: shutdown page, everything off, then the start page
  onPress(power.shutdown, [
    showPage(pageNumbers.shutdown),
    setDigital(shuttingDown, true),
    ...switchDisplayOff,
  ]),
  onPress(shutdownFinished, [
    setDigital(shuttingDown, false),
    showPage(pageNumbers.start),
  ]),
];

const navigationCues: IEmulatorCue[] = [
  onPress(navigation.presentation, [showPage(pageNumbers.presentation)]),
  onPress(navigation.microphones, [showPage(pageNumbers.microphones)]),
  onPress(admin.enter, [showPage(pageNumbers.admin)]),
  onPress(admin.leave, [showPage(pageNumbers.presentation)]),
];

const presentationCues: IEmulatorCue[] = [
  // A source switches the display on, like most real rooms do
  ...presentation.sources.map((sourceJoin, index) =>
    onPress(sourceJoin, [
      selectOneDigital(sourceJoin, presentation.sources),
      setSerial(presentation.activeSourceName, sourceNames[index]),
      setDigital(presentation.displayOn, true),
    ]),
  ),
  onPress(presentation.sourceOff, [
    ...presentation.sources.map((sourceJoin) => setDigital(sourceJoin, false)),
    setSerial(presentation.activeSourceName, "Bild aus"),
  ]),
  onPress(presentation.displayOn, switchDisplayOn),
  onPress(presentation.displayOff, switchDisplayOff),
];

const audioCues: IEmulatorCue[] = [
  onAnalogChange(audio.volume, [followAnalog(audio.volume)]),
  onPress(audio.speakerMute, [toggleDigital(audio.speakerMute)]),
  onPress(audio.microphonesMute, [toggleDigital(audio.microphonesMute)]),
  onPress(audio.echoCancellationOn, [
    setDigital(audio.echoCancellationOn, true),
  ]),
  onPress(audio.echoCancellationOff, [
    setDigital(audio.echoCancellationOn, false),
  ]),
  ...microphones.faders.map((fader) =>
    onAnalogChange(fader, [followAnalog(fader)]),
  ),
  ...microphones.mutes.map((mute) => onPress(mute, [toggleDigital(mute)])),
  ...microphones.levels.map((level, index) =>
    onAnalogChange(`emulator.microphoneLevel.${index}`, [
      followAnalogInto(level),
    ]),
  ),
];

export const emulatorScenario: IEmulatorScenario = {
  // Processor state right after boot: program running, start page
  onStart: [
    startDigital(system.processorReady, true),
    startAnalog(system.currentPage, pageNumbers.start),
    startDigital(power.starting, false),
    startAnalog(power.startupProgress, 0),
    startSerial(room.title, "Besprechungsraum 4.12"),
    ...sourceNames.map((name, index) =>
      startSerial(presentation.sourceNames[index], name),
    ),
    ...sourceHasSignal.map((hasSignal, index) =>
      startDigital(presentation.sourceHasSignal[index], hasSignal),
    ),
    startAnalog(audio.volume, 32768),
    startDigital(audio.echoCancellationOn, true),
    ...microphoneNames.map((name, index) =>
      startSerial(microphones.names[index], name),
    ),
    ...microphones.faders.map((fader) => startAnalog(fader, 45000)),
    ...showcaseOnStart, // showcase
  ],
  cues: [
    ...powerCues,
    ...navigationCues,
    ...presentationCues,
    ...audioCues,
    ...showcaseCues, // showcase
  ],
};

/**
 * Start states for development, laid over onStart. Pick one in your own
 * .env.local, e.g. VITE_EMULATOR_PRESET=running, so you land where you work.
 * Multi-room jobs can add one preset per room or site here.
 */
export const emulatorStartPresets: Record<string, TScenarioOnStart[]> = {
  // System already on: skip the start page and the loading time
  running: [
    startAnalog(system.currentPage, pageNumbers.presentation),
    startDigital(presentation.displayOn, true),
    startAnalog(presentation.displayWarmup, 65535),
    startDigital(presentation.sources[0], true),
    startSerial(presentation.activeSourceName, sourceNames[0]),
  ],
  // Straight to the admin pages
  admin: [startAnalog(system.currentPage, pageNumbers.admin)],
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

/** A lively microphone level that drops to zero while the channel is muted */
const microphoneLevel = (index: number) => (tick: number) => {
  const isMuted =
    readEmulatorState("digital", microphones.mutes[index]) ||
    readEmulatorState("digital", audio.microphonesMute);
  if (isMuted) return 0;
  const fader = readEmulatorState("analog", microphones.faders[index]) / 65535;
  const speech =
    0.45 +
    Math.sin(tick / (4 + index)) * 0.2 +
    Math.sin(tick / (1.7 + index / 3)) * 0.12 +
    (Math.random() - 0.5) * 0.2;
  return Math.min(65535, Math.max(0, speech * fader * 65535 * 1.1));
};

export const emulatorPeriodicEvents: PeriodicAnalogEvent[] = [
  ...microphones.levels.map((_, index) => ({
    eventName: `emulator.microphoneLevel.${index}`,
    everyMs: 120,
    nextValue: microphoneLevel(index),
  })),
  ...showcasePeriodicEvents, // showcase
];
