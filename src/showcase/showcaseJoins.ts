// Joins that only the showcase gallery uses. They are all in the 2000-2999 range, so that
// they do not conflict with the joins of a project. `npm run new-project` deletes this file.
import {
  analogJoin,
  analogJoinRange,
  defineJoinMap,
  digitalJoin,
  digitalJoinRange,
  serialJoin,
  serialJoinRange,
} from "../core/joins";

export const showcaseJoinMap = defineJoinMap({
  /** Sidebar: one request join for each gallery page */
  navigation: digitalJoinRange({ first: 2980, count: 12 }),

  /**
   * Tabs of the demo room pages. The main tabs follow the DEKOM convention
   * (21 and 22 are the pages of the template). The admin tabs are in the showcase range.
   */
  demoNavigation: {
    conference: digitalJoin(23),
    camera: digitalJoin(24),
    room: digitalJoin(25),
    roomSetup: digitalJoin(2971),
    mediaTechnology: digitalJoin(2972),
    simulation: digitalJoin(2973),
    videoMatrix: digitalJoin(2974),
    audioMatrix: digitalJoin(2975),
  },

  /** Courtroom gallery page: attendance, start wizard, public / private display */
  courtroom: {
    /** One toggle for each seat on the seating plan, with feedback on the same join */
    seats: digitalJoinRange({ first: 2461, count: 9 }),
    /** Press: starts the system (last wizard step). Feedback: the system runs. */
    startSystem: digitalJoin(2471),
    systemRunning: digitalJoin(2472),
    stopSystem: digitalJoin(2473),
    /** Evidence on the gallery display (asks first) and on the bench display */
    showOnPublicDisplay: digitalJoin(2481),
    showOnBenchDisplay: digitalJoin(2482),
  },

  /** Admin video matrix: crosspoint for output o (0-4) and input i (0-6) is 2851 + o * 10 + i */
  videoMatrix: {
    firstCrosspoint: 2851,
  },

  /** Admin audio matrix: crosspoint for output o (0-3) and input i (0-6) is 2151 + o * 10 + i */
  audioMatrix: {
    firstCrosspoint: 2151,
    outputMutes: digitalJoinRange({ first: 2191, count: 4 }),
  },

  /** Teams Room page of the demo room. These joins are in addition to the conferencing joins. */
  meeting: {
    nextTitle: serialJoin(2751),
    nextTime: serialJoin(2752),
    join: digitalJoin(2751),
    cameraOff: digitalJoin(2752),
    /** Content that the user shares into the call, interlocked */
    shareSources: digitalJoinRange({ first: 2761, count: 3 }),
    stopSharing: digitalJoin(2769),
  },

  buttons: {
    momentary: digitalJoin(2001),
    toggle: digitalJoin(2002),
    scenes: digitalJoinRange({ first: 2011, count: 4 }),
    microphoneMute: digitalJoin(2021),
    speakerMute: digitalJoin(2022),
    variants: digitalJoinRange({ first: 2031, count: 5 }),
    /** Switches that control the visible / enabled / loading demo */
    demoVisible: digitalJoin(2041),
    demoEnabled: digitalJoin(2042),
    demoLoading: digitalJoin(2043),
    demoTarget: digitalJoin(2044),
    floorOff: digitalJoin(2051),
    floorIsOff: digitalJoin(2052),
    projectorPower: digitalJoin(2061),
    projectorWarmup: analogJoin(2061),
    /** One analog join, one value for each button: 1 HDMI 1, 2 HDMI 2, 3 DisplayPort, 4 Stream */
    displayInput: analogJoin(2071),
  },

  audio: {
    channelFaders: analogJoinRange({ first: 2101, count: 6 }),
    channelMutes: digitalJoinRange({ first: 2101, count: 6 }),
    channelLevels: analogJoinRange({ first: 2111, count: 6 }),
    channelNames: serialJoinRange({ first: 2101, count: 6 }),
    masterVolume: analogJoin(2121),
    masterMute: digitalJoin(2121),
    masterLevelLeft: analogJoin(2122),
    masterLevelRight: analogJoin(2123),
    bass: analogJoin(2131),
    treble: analogJoin(2132),
    volumeUp: digitalJoin(2141),
    volumeDown: digitalJoin(2142),
  },

  sources: {
    select: digitalJoinRange({ first: 2201, count: 6 }),
    names: serialJoinRange({ first: 2201, count: 6 }),
    hasSignal: digitalJoinRange({ first: 2211, count: 6 }),
    displays: digitalJoinRange({ first: 2221, count: 3 }),
    share: digitalJoin(2231),
    shareStatus: serialJoin(2231),
  },

  matrix: {
    /** Crosspoint for output o (0-3) and input i (0-5): 2301 + o * 10 + i */
    firstCrosspoint: 2301,
    presetRecall: digitalJoinRange({ first: 2351, count: 3 }),
    presetSave: digitalJoinRange({ first: 2361, count: 3 }),
  },

  room: {
    zones: digitalJoinRange({ first: 2401, count: 3 }),
    wallOpen: digitalJoin(2411),
    combine: digitalJoin(2412),
    split: digitalJoin(2413),
    lightScenes: digitalJoinRange({ first: 2421, count: 4 }),
    dimmers: analogJoinRange({ first: 2421, count: 3 }),
    blindsUp: digitalJoin(2431),
    blindsStop: digitalJoin(2432),
    blindsDown: digitalJoin(2433),
    blindsPosition: analogJoin(2431),
    setpoint: analogJoin(2441),
    currentTemperature: serialJoin(2441),
  },

  camera: {
    up: digitalJoin(2501),
    down: digitalJoin(2502),
    left: digitalJoin(2503),
    right: digitalJoin(2504),
    home: digitalJoin(2505),
    zoomIn: digitalJoin(2506),
    zoomOut: digitalJoin(2507),
    presetRecall: digitalJoinRange({ first: 2511, count: 6 }),
    presetSave: digitalJoinRange({ first: 2521, count: 6 }),
    tracking: digitalJoin(2531),
    /** The camera that the controls move, interlocked */
    select: digitalJoinRange({ first: 2541, count: 2 }),
    position: serialJoin(2501),
  },

  displays: {
    powerOn: digitalJoinRange({ first: 2601, count: 2 }),
    powerOff: digitalJoinRange({ first: 2611, count: 2 }),
    isOn: digitalJoinRange({ first: 2621, count: 2 }),
    warmup: analogJoinRange({ first: 2601, count: 2 }),
    input: analogJoinRange({ first: 2611, count: 2 }),
    liftUp: digitalJoin(2631),
    liftStop: digitalJoin(2632),
    liftDown: digitalJoin(2633),
    liftPosition: analogJoin(2631),
    multiviewLayouts: digitalJoinRange({ first: 2641, count: 4 }),
  },

  conferencing: {
    dialString: serialJoin(2701),
    dial: digitalJoin(2701),
    hangUp: digitalJoin(2702),
    inCall: digitalJoin(2703),
    callStatus: serialJoin(2702),
    /** Seconds after the start of the call */
    callDuration: analogJoin(2703),
    privacyMute: digitalJoin(2711),
    backToTeams: digitalJoin(2721),
  },

  inputs: {
    pinAccepted: digitalJoin(2801),
    processorPin: serialJoin(2803),
    roomName: serialJoin(2801),
    language: analogJoin(2801),
    signage: serialJoin(2802),
  },

  overlays: {
    simulateProcessorRestart: digitalJoin(2901),
    fireAlarm: digitalJoin(2902),
    triggerFireAlarm: digitalJoin(2903),
    roomCombined: digitalJoin(2904),
    triggerRoomCombined: digitalJoin(2905),
    message: serialJoin(2901),
    triggerMessage: digitalJoin(2906),
    showcaseShutdown: digitalJoin(2907),
  },
});

/** Crosspoint join for one output and input of the matrix demo */
export const matrixCrosspoint = (outputIndex: number, inputIndex: number) =>
  digitalJoin(
    showcaseJoinMap.matrix.firstCrosspoint + outputIndex * 10 + inputIndex,
  );

/** Crosspoint join of the admin video matrix */
export const videoMatrixCrosspoint = (
  outputIndex: number,
  inputIndex: number,
) =>
  digitalJoin(
    showcaseJoinMap.videoMatrix.firstCrosspoint + outputIndex * 10 + inputIndex,
  );

/** Crosspoint join of the admin audio matrix */
export const audioMatrixCrosspoint = (
  outputIndex: number,
  inputIndex: number,
) =>
  digitalJoin(
    showcaseJoinMap.audioMatrix.firstCrosspoint + outputIndex * 10 + inputIndex,
  );
