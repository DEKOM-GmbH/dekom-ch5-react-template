// The behavior of the simulated processor in `npm run dev:emu`.
// It uses the same joinMap as the UI. Thus, if you change the name of a join, the two stay the same.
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
  camera,
  room,
  admin,
} = joinMap;

/** Signals that only the emulator uses. They complete slow work after a delay. */
const startupFinished = digitalJoin("emulator.startupFinished");
const shuttingDown = digitalJoin("emulator.shuttingDown");
const shutdownFinished = digitalJoin("emulator.shutdownFinished");
const startupDurationMs = 3000;
const shutdownDurationMs = 2000;

/** The processor sets the analog page join to show a page */
const showPage = (pageNumber: number) =>
  setAnalog(system.currentPage, pageNumber);

const sourceNames = ["Laptop HDMI", "ClickShare", "Raum-PC", "Media-Player"];
const sourceHasSignal = [true, true, false, true];
const microphoneNames = ["Decke", "Funk 1", "Funk 2", "Pult"];
const cameraNames = ["Kamera vorne", "Kamera hinten"];
/** Camera 2 has no home position. Select it to see the direction pad without the center button. */
const cameraHasHome = [true, false];
const cameraPresetNames = ["Totale", "Tisch", "Rednerpult", "Whiteboard"];

/** Display on: the feedback is high, and the warm-up runs for 3 seconds */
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
  // "System einschalten": shows the loading page. The progress runs for 3 seconds.
  onPress(power.start, [
    showPage(pageNumbers.loading),
    setDigital(power.starting, true),
    ...rampAnalog(power.startupProgress, {
      from: 0,
      to: 65535,
      durationMs: startupDurationMs,
    }),
  ]),
  // Start-up is complete: display on, first source, first main page
  onPress(startupFinished, [
    setDigital(power.starting, false),
    setAnalog(power.startupProgress, 0),
    ...switchDisplayOn,
    selectOneDigital(presentation.sources[0], presentation.sources),
    setSerial(presentation.activeSourceName, sourceNames[0]),
    showPage(pageNumbers.presentation),
  ]),
  // The user confirmed the shutdown: shutdown page, all devices off, then the start page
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
  onPress(navigation.camera, [showPage(pageNumbers.camera)]),
  onPress(admin.enter, [showPage(pageNumbers.admin)]),
  onPress(admin.leave, [showPage(pageNumbers.presentation)]),
];

const presentationCues: IEmulatorCue[] = [
  // A source switches the display on. Most real rooms do this.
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

const cameraCues: IEmulatorCue[] = [
  // Each movement button shows what the camera does in the status text
  ...(
    [
      [camera.up, "Neigen hoch"],
      [camera.down, "Neigen runter"],
      [camera.left, "Schwenk links"],
      [camera.right, "Schwenk rechts"],
      [camera.zoomIn, "Zoom hinein"],
      [camera.zoomOut, "Zoom heraus"],
      [camera.home, "Grundstellung"],
    ] as const
  ).map(([join, text]) => onPress(join, [setSerial(camera.position, text)])),
  ...camera.select.map((selectJoin, index) =>
    onPress(selectJoin, [
      selectOneDigital(selectJoin, camera.select),
      setDigital(camera.homeAvailable, cameraHasHome[index]),
      setSerial(camera.position, cameraNames[index]),
    ]),
  ),
  ...camera.presetRecall.map((recallJoin, index) =>
    onPress(recallJoin, [
      selectOneDigital(recallJoin, camera.presetRecall),
      setSerial(camera.position, cameraPresetNames[index]),
    ]),
  ),
  ...camera.presetSave.map((saveJoin, index) =>
    onPress(saveJoin, [
      setSerial(camera.position, `${cameraPresetNames[index]} gespeichert`),
    ]),
  ),
  onPress(camera.tracking, [toggleDigital(camera.tracking)]),
];

export const emulatorScenario: IEmulatorScenario = {
  // The processor state immediately after boot: the program runs, start page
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
    ...cameraNames.map((name, index) => startSerial(camera.names[index], name)),
    ...cameraPresetNames.map((name, index) =>
      startSerial(camera.presetNames[index], name),
    ),
    startDigital(camera.select[0], true),
    startDigital(camera.homeAvailable, cameraHasHome[0]),
    startDigital(camera.presetRecall[0], true),
    startSerial(camera.position, cameraPresetNames[0]),
    ...showcaseOnStart, // showcase
  ],
  cues: [
    ...powerCues,
    ...navigationCues,
    ...presentationCues,
    ...audioCues,
    ...cameraCues,
    ...showcaseCues, // showcase
  ],
};

/**
 * Start states for development. They override onStart. Select one in your own
 * .env.local, for example VITE_EMULATOR_PRESET=running. Thus, the UI starts on the page that you work on.
 * For jobs with two or more rooms, add one preset for each room or site here.
 */
export const emulatorStartPresets: Record<string, TScenarioOnStart[]> = {
  // The system is already on: skips the start page and the loading time
  running: [
    startAnalog(system.currentPage, pageNumbers.presentation),
    startDigital(presentation.displayOn, true),
    startAnalog(presentation.displayWarmup, 65535),
    startDigital(presentation.sources[0], true),
    startSerial(presentation.activeSourceName, sourceNames[0]),
  ],
  // Opens the admin pages directly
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

/** A microphone level that changes continuously. It goes to zero while the channel is muted. */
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
