// The behavior of the simulated processor on the gallery pages (npm run dev:emu).
// It is also a set of examples: it shows all usual processor behaviors with the cue builders.
import type {
  IEmulatorAction,
  IEmulatorCue,
  TScenarioOnStart,
} from "@crestron/ch5-crcomlib";
import {
  followAnalog,
  followAnalogInto,
  followDigital,
  followSerial,
  onAnalogChange,
  onPress,
  onPressAndRelease,
  onSerialChange,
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
} from "../core/emulator";
import { analogJoin, digitalJoin, type DigitalJoin } from "../core/joins";
import { joinMap } from "../joins";
import { demoPageNumbers, galleryRoutes } from "./showcaseRoutes";
import {
  audioMatrixCrosspoint,
  matrixCrosspoint,
  showcaseJoinMap,
  videoMatrixCrosspoint,
} from "./showcaseJoins";
import {
  audioInputs,
  audioOutputs,
  audioStartRouting,
  videoInputs,
  videoOutputs,
  videoStartRouting,
} from "./demoRoom/matrixDevices";

const {
  navigation,
  demoNavigation,
  meeting,
  buttons,
  audio,
  sources,
  matrix,
  room,
  camera,
  displays,
  conferencing,
  inputs,
  overlays,
  courtroom,
} = showcaseJoinMap;

/** Signals that only the emulator uses */
const internal = {
  messageVisible: digitalJoin("emulator.showcase.messageVisible"),
  clearMessage: digitalJoin("emulator.showcase.clearMessage"),
  restarting: digitalJoin("emulator.showcase.restarting"),
  restartFinished: digitalJoin("emulator.showcase.restartFinished"),
  fireAlarmOver: digitalJoin("emulator.showcase.fireAlarmOver"),
  roomCombinedOver: digitalJoin("emulator.showcase.roomCombinedOver"),
  /** 0 stop, 1 up, 2 down */
  blindsDirection: analogJoin("emulator.showcase.blindsDirection"),
  liftDirection: analogJoin("emulator.showcase.liftDirection"),
};

/** A processor message that becomes a toast. The processor removes it after 1.5 s. */
const showMessage = (text: string): IEmulatorAction[] => [
  setSerial(overlays.message, text),
  setDigital(internal.messageVisible, true),
];

/** Each button toggles its own feedback */
const toggles = (joins: DigitalJoin[]) =>
  joins.map((join) => onPress(join, [toggleDigital(join)]));

/** Each button selects itself. The other buttons go low. */
const interlocked = (
  joins: DigitalJoin[],
  extraActions: IEmulatorAction[][] = [],
) =>
  joins.map((join, index) =>
    onPress(join, [
      selectOneDigital(join, joins),
      ...(extraActions[index] ?? []),
    ]),
  );

const crosspointRow = (outputIndex: number) =>
  Array.from({ length: 6 }, (_, inputIndex) =>
    matrixCrosspoint(outputIndex, inputIndex),
  );

/** Routing of the three matrix presets: the input index for each output */
const matrixPresets = [
  [0, 0, 0, 4],
  [4, 3, 0, 4],
  [5, 5, 2, 2],
];

const lightScenePresets = [
  [65535, 65535, 65535],
  [26000, 52000, 13000],
  [6500, 13000, 0],
  [0, 0, 0],
];

export const showcaseCues: IEmulatorCue[] = [
  // Sidebar: each request join shows its gallery page
  ...navigation.map((requestJoin, index) =>
    onPress(requestJoin, [
      setAnalog(joinMap.system.currentPage, galleryRoutes[index].pageNumber),
    ]),
  ),

  // ---- Demo room: tabs ----
  ...(
    [
      [demoNavigation.conference, demoPageNumbers.conference],
      [demoNavigation.camera, demoPageNumbers.camera],
      [demoNavigation.room, demoPageNumbers.room],
      [demoNavigation.roomSetup, demoPageNumbers.roomSetup],
      [demoNavigation.mediaTechnology, demoPageNumbers.mediaTechnology],
      [demoNavigation.simulation, demoPageNumbers.simulation],
      [demoNavigation.videoMatrix, demoPageNumbers.videoMatrix],
      [demoNavigation.audioMatrix, demoPageNumbers.audioMatrix],
    ] as const
  ).map(([requestJoin, pageNumber]) =>
    onPress(requestJoin, [setAnalog(joinMap.system.currentPage, pageNumber)]),
  ),

  // ---- Demo room: Teams meeting ----
  onPress(meeting.join, [
    setDigital(conferencing.inCall, true),
    setSerial(conferencing.callStatus, "Projekt-Jour-fixe"),
    setAnalog(conferencing.callDuration, 0),
  ]),
  ...toggles([meeting.cameraOff]),
  ...interlocked(meeting.shareSources),
  onPress(meeting.stopSharing, [
    ...meeting.shareSources.map((sourceJoin) => setDigital(sourceJoin, false)),
  ]),
  ...interlocked(camera.select),

  // ---- Demo room: admin matrices ----
  // Video: one input for each output. The processor interlocks the row.
  ...videoOutputs.flatMap((_, outputIndex) => {
    const row = videoInputs.map((_, inputIndex) =>
      videoMatrixCrosspoint(outputIndex, inputIndex),
    );
    return row.map((crosspoint) =>
      onPress(crosspoint, [selectOneDigital(crosspoint, row)]),
    );
  }),
  // Audio: each crosspoint toggles independently (a mixer)
  ...toggles(
    audioOutputs.flatMap((_, outputIndex) =>
      audioInputs.map((_, inputIndex) =>
        audioMatrixCrosspoint(outputIndex, inputIndex),
      ),
    ),
  ),
  ...toggles(showcaseJoinMap.audioMatrix.outputMutes),

  // ---- Buttons ----
  onPressAndRelease(buttons.momentary, [followDigital(buttons.momentary)]),
  ...toggles([
    buttons.toggle,
    buttons.microphoneMute,
    buttons.speakerMute,
    buttons.demoVisible,
    buttons.demoEnabled,
    buttons.demoLoading,
    buttons.demoTarget,
    ...buttons.variants,
  ]),
  ...interlocked(buttons.scenes),
  onAnalogChange(buttons.displayInput, [followAnalog(buttons.displayInput)]),
  onPress(buttons.floorOff, [toggleDigital(buttons.floorIsOff)]),
  onPress(buttons.projectorPower, [
    toggleDigital(buttons.projectorPower),
    rampAnalog(buttons.projectorWarmup, {
      from: 0,
      to: 65535,
      durationMs: 4000,
    }),
  ]),

  // ---- Courtroom ----
  ...toggles([
    ...courtroom.seats,
    courtroom.showOnPublicDisplay,
    courtroom.showOnBenchDisplay,
  ]),
  onPress(courtroom.startSystem, [setDigital(courtroom.systemRunning, true)]),
  onPress(courtroom.stopSystem, [setDigital(courtroom.systemRunning, false)]),

  // ---- Audio ----
  ...audio.channelFaders.map((fader) =>
    onAnalogChange(fader, [followAnalog(fader)]),
  ),
  ...toggles([...audio.channelMutes, audio.masterMute]),
  onAnalogChange(audio.masterVolume, [followAnalog(audio.masterVolume)]),
  onAnalogChange(audio.bass, [followAnalog(audio.bass)]),
  onAnalogChange(audio.treble, [followAnalog(audio.treble)]),
  // High while you push the button. The periodic "volumeRamp" event moves the volume.
  onPressAndRelease(audio.volumeUp, [followDigital(audio.volumeUp)]),
  onPressAndRelease(audio.volumeDown, [followDigital(audio.volumeDown)]),
  onAnalogChange("emulator.showcase.volumeRamp", [
    followAnalogInto(audio.masterVolume),
  ]),
  ...audio.channelLevels.map((level, index) =>
    onAnalogChange(`emulator.showcase.level.${index}`, [
      followAnalogInto(level),
    ]),
  ),
  onAnalogChange("emulator.showcase.level.left", [
    followAnalogInto(audio.masterLevelLeft),
  ]),
  onAnalogChange("emulator.showcase.level.right", [
    followAnalogInto(audio.masterLevelRight),
  ]),

  // ---- Sources ----
  ...interlocked(sources.select),
  ...toggles(sources.displays),
  onPress(sources.share, [
    setSerial(sources.shareStatus, "Inhalt wird geteilt"),
  ]),

  // ---- Matrix ----
  ...Array.from({ length: 4 }, (_, outputIndex) =>
    crosspointRow(outputIndex).map((crosspoint) =>
      onPress(crosspoint, [
        selectOneDigital(crosspoint, crosspointRow(outputIndex)),
      ]),
    ),
  ).flat(),
  ...interlocked(
    matrix.presetRecall,
    matrixPresets.map((routing) =>
      routing.flatMap((inputIndex, outputIndex) =>
        selectOneDigital(
          matrixCrosspoint(outputIndex, inputIndex),
          crosspointRow(outputIndex),
        ),
      ),
    ),
  ),
  ...matrix.presetSave.map((saveJoin) =>
    onPress(saveJoin, showMessage("Matrix-Preset gespeichert")),
  ),

  // ---- Room ----
  ...toggles(room.zones),
  onPress(room.combine, [setDigital(room.wallOpen, true)]),
  onPress(room.split, [setDigital(room.wallOpen, false)]),
  ...interlocked(
    room.lightScenes,
    lightScenePresets.map((levels) =>
      levels.map((level, index) => setAnalog(room.dimmers[index], level)),
    ),
  ),
  ...room.dimmers.map((dimmer) =>
    onAnalogChange(dimmer, [followAnalog(dimmer)]),
  ),
  onPress(room.blindsUp, [setAnalog(internal.blindsDirection, 1)]),
  onPress(room.blindsDown, [setAnalog(internal.blindsDirection, 2)]),
  onPress(room.blindsStop, [setAnalog(internal.blindsDirection, 0)]),
  onAnalogChange("emulator.showcase.blindsPosition", [
    followAnalogInto(room.blindsPosition),
  ]),
  onAnalogChange(room.setpoint, [followAnalog(room.setpoint)]),

  // ---- Camera ----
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
  ...interlocked(camera.presetRecall),
  ...camera.presetSave.map((saveJoin, index) =>
    onPress(saveJoin, [
      setSerial(camera.position, `Preset ${index + 1} gespeichert`),
    ]),
  ),
  ...toggles([camera.tracking]),

  // ---- Displays ----
  ...displays.powerOn.map((powerOn, index) =>
    onPress(powerOn, [
      setDigital(displays.isOn[index], true),
      rampAnalog(displays.warmup[index], {
        from: 0,
        to: 65535,
        durationMs: 4000,
      }),
    ]),
  ),
  ...displays.powerOff.map((powerOff, index) =>
    onPress(powerOff, [
      setDigital(displays.isOn[index], false),
      setAnalog(displays.warmup[index], 0),
    ]),
  ),
  ...displays.input.map((input) =>
    onAnalogChange(input, [followAnalog(input)]),
  ),
  onPress(displays.liftUp, [setAnalog(internal.liftDirection, 1)]),
  onPress(displays.liftDown, [setAnalog(internal.liftDirection, 2)]),
  onPress(displays.liftStop, [setAnalog(internal.liftDirection, 0)]),
  onAnalogChange("emulator.showcase.liftPosition", [
    followAnalogInto(displays.liftPosition),
  ]),
  ...interlocked(displays.multiviewLayouts),

  // ---- Conferencing ----
  // The dialed address becomes the call status. A codec also shows the far end in this way.
  onSerialChange(conferencing.dialString, [
    followSerial(conferencing.callStatus),
  ]),
  onPress(conferencing.dial, [
    setDigital(conferencing.inCall, true),
    setAnalog(conferencing.callDuration, 0),
  ]),
  onPress(conferencing.hangUp, [
    setDigital(conferencing.inCall, false),
    setSerial(conferencing.callStatus, "Aufgelegt"),
    ...meeting.shareSources.map((sourceJoin) => setDigital(sourceJoin, false)),
    setDigital(meeting.cameraOff, false),
  ]),
  onAnalogChange("emulator.showcase.callSeconds", [
    followAnalogInto(conferencing.callDuration),
  ]),
  ...toggles([conferencing.privacyMute]),
  onPress(
    conferencing.backToTeams,
    showMessage("Teams-Raum ist wieder im Vordergrund"),
  ),

  // ---- Inputs ----
  onPress(inputs.pinAccepted, [setDigital(inputs.pinAccepted, true)]),
  onSerialChange(inputs.roomName, [followSerial(inputs.roomName)]),
  onSerialChange(inputs.signage, [followSerial(inputs.signage)]),
  onAnalogChange(inputs.language, [followAnalog(inputs.language)]),

  // ---- Overlays ----
  onPress(overlays.simulateProcessorRestart, [
    setDigital(joinMap.system.processorReady, false),
    setDigital(internal.restarting, true),
  ]),
  onPress(internal.restartFinished, [
    setDigital(joinMap.system.processorReady, true),
    setDigital(internal.restarting, false),
  ]),
  onPress(overlays.triggerFireAlarm, [setDigital(overlays.fireAlarm, true)]),
  onPress(internal.fireAlarmOver, [setDigital(overlays.fireAlarm, false)]),
  onPress(overlays.triggerRoomCombined, [
    setDigital(overlays.roomCombined, true),
  ]),
  onPress(internal.roomCombinedOver, [
    setDigital(overlays.roomCombined, false),
  ]),
  onPress(
    overlays.triggerMessage,
    showMessage("Projektor 1: Bitte Filter reinigen"),
  ),
  onPress(
    overlays.showcaseShutdown,
    showMessage("Demo: Ausschalten bestätigt"),
  ),
  onPress(internal.clearMessage, [
    setSerial(overlays.message, ""),
    setDigital(internal.messageVisible, false),
  ]),
];

export const showcaseOnStart: TScenarioOnStart[] = [
  startDigital(buttons.demoVisible, true),
  startDigital(buttons.demoEnabled, true),
  startDigital(buttons.scenes[0], true),
  ...["Pult", "Funk 1", "Funk 2", "Decke", "Laptop", "Teams"].map(
    (name, index) => startSerial(audio.channelNames[index], name),
  ),
  ...audio.channelFaders.map((fader, index) =>
    startAnalog(fader, 30000 + index * 4000),
  ),
  startAnalog(audio.masterVolume, 42000),
  startAnalog(audio.bass, 32768),
  startAnalog(audio.treble, 38000),
  ...["Laptop 1", "HDMI Tisch", "Funk", "Raum-PC", "Kamera", "Signage"].map(
    (name, index) => startSerial(sources.names[index], name),
  ),
  ...[true, true, false, true, true, false].map((hasSignal, index) =>
    startDigital(sources.hasSignal[index], hasSignal),
  ),
  ...matrixPresets[0].map((inputIndex, outputIndex) =>
    startDigital(matrixCrosspoint(outputIndex, inputIndex), true),
  ),
  startDigital(room.zones[1], true),
  ...lightScenePresets[1].map((level, index) =>
    startAnalog(room.dimmers[index], level),
  ),
  startDigital(room.lightScenes[1], true),
  startAnalog(room.blindsPosition, 20000),
  startAnalog(room.setpoint, 215),
  startSerial(room.currentTemperature, "22,4 °C"),
  startDigital(camera.presetRecall[0], true),
  startDigital(camera.select[0], true),
  ...videoStartRouting.map((inputIndex, outputIndex) =>
    startDigital(videoMatrixCrosspoint(outputIndex, inputIndex), true),
  ),
  ...audioStartRouting.flatMap((inputIndexes, outputIndex) =>
    inputIndexes.map((inputIndex) =>
      startDigital(audioMatrixCrosspoint(outputIndex, inputIndex), true),
    ),
  ),
  startSerial(meeting.nextTitle, "Projekt-Jour-fixe"),
  startSerial(meeting.nextTime, "Heute, 10:00 – 10:45"),
  startSerial(camera.position, "Preset 1"),
  ...displays.input.map((input) => startAnalog(input, 1)),
  startAnalog(displays.liftPosition, 0),
  startDigital(displays.multiviewLayouts[0], true),
  startSerial(inputs.roomName, "Besprechungsraum 4.12"),
  startAnalog(inputs.language, 1),
  startSerial(inputs.signage, "Willkommen, DEKOM"),
  startSerial(inputs.processorPin, "2468"),
  startAnalog(buttons.displayInput, 1),
  // The judge and the clerk are already in their seats
  startDigital(courtroom.seats[0], true),
  startDigital(courtroom.seats[3], true),
];

export const showcaseDelayedEvents: DelayedEvent[] = [
  {
    whenDigitalStateTurnsOn: internal.messageVisible,
    delayMs: 1500,
    thenPulseEvent: internal.clearMessage.name,
  },
  {
    whenDigitalStateTurnsOn: internal.restarting,
    delayMs: 3000,
    thenPulseEvent: internal.restartFinished.name,
  },
  {
    whenDigitalStateTurnsOn: overlays.fireAlarm,
    delayMs: 4000,
    thenPulseEvent: internal.fireAlarmOver.name,
  },
  {
    whenDigitalStateTurnsOn: overlays.roomCombined,
    delayMs: 4000,
    thenPulseEvent: internal.roomCombinedOver.name,
  },
];

const clamp = (value: number) => Math.min(65535, Math.max(0, value));

/** Moves a position while its direction state is 1 (up = to 0) or 2 (down) */
const moveWhileDriving =
  (direction: { name: string }, position: { name: string }, step: number) =>
  () => {
    const current = readEmulatorState("analog", position);
    const drive = readEmulatorState("analog", direction);
    return clamp(current + (drive === 1 ? -step : drive === 2 ? step : 0));
  };

/** A realistic audio level that changes continuously */
const noisyLevel = (base: number, seed: number) => (tick: number) =>
  clamp(
    base +
      Math.sin(tick / (3 + seed)) * 9000 +
      Math.sin(tick / (1.3 + seed / 5)) * 6000 +
      (Math.random() - 0.5) * 8000,
  );

export const showcasePeriodicEvents: PeriodicAnalogEvent[] = [
  ...audio.channelLevels.map((_, index) => ({
    eventName: `emulator.showcase.level.${index}`,
    everyMs: 120,
    nextValue: noisyLevel(26000 + index * 3000, index),
  })),
  {
    eventName: "emulator.showcase.level.left",
    everyMs: 120,
    nextValue: noisyLevel(40000, 7),
  },
  {
    eventName: "emulator.showcase.level.right",
    everyMs: 120,
    nextValue: noisyLevel(38000, 9),
  },
  {
    eventName: "emulator.showcase.volumeRamp",
    everyMs: 100,
    nextValue: () => {
      const volume = readEmulatorState("analog", audio.masterVolume);
      if (readEmulatorState("digital", audio.volumeUp))
        return clamp(volume + 1500);
      if (readEmulatorState("digital", audio.volumeDown))
        return clamp(volume - 1500);
      return volume;
    },
  },
  {
    eventName: "emulator.showcase.blindsPosition",
    everyMs: 100,
    nextValue: moveWhileDriving(
      internal.blindsDirection,
      room.blindsPosition,
      1500,
    ),
  },
  {
    eventName: "emulator.showcase.liftPosition",
    everyMs: 100,
    nextValue: moveWhileDriving(
      internal.liftDirection,
      displays.liftPosition,
      1200,
    ),
  },
  {
    eventName: "emulator.showcase.callSeconds",
    everyMs: 1000,
    nextValue: () =>
      readEmulatorState("digital", conferencing.inCall)
        ? readEmulatorState("analog", conferencing.callDuration) + 1
        : 0,
  },
];
