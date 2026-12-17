// The joins of this project, with readable names.
// Start with the DEKOM defaults. Then override or add the joins that this project needs.
import {
  analogJoin,
  analogJoinRange,
  defaultJoinMap,
  defineJoinMap,
  digitalJoin,
  digitalJoinRange,
  serialJoin,
  serialJoinRange,
} from "./core/joins";

export const joinMap = defineJoinMap({
  ...defaultJoinMap,

  // Example override: the processor of this project uses digital 91 for shutdown
  // power: { ...defaultJoinMap.power, shutdown: digitalJoin(91) },

  // Bottom navigation: the panel sends a request. The processor answers with the page join.
  // DEKOM convention: 21-24 for the main tabs.
  navigation: {
    presentation: digitalJoin(21),
    microphones: digitalJoin(22),
    camera: digitalJoin(23),
  },
  presentation: {
    /** One button for each source. The processor interlocks them. */
    sources: digitalJoinRange({ first: 101, count: 4 }),
    /** Source names. If an input gets a new name, the panel does not need a new file. */
    sourceNames: serialJoinRange({ first: 101, count: 4 }),
    /** High while the input has a signal (green dot) */
    sourceHasSignal: digitalJoinRange({ first: 111, count: 4 }),
    /** Press: switches the source off (the display shows nothing) */
    sourceOff: digitalJoin(109),
    /** The name of the source on the display, for the status line */
    activeSourceName: serialJoin(21),
    /** Discrete display power: pulse 121 = on, 122 = off, feedback on 121 */
    displayOn: digitalJoin(121),
    displayOff: digitalJoin(122),
    /** Display warm-up 0..65535 after the display comes on */
    displayWarmup: analogJoin(121),
  },
  audio: {
    /** Media volume, on all main pages (volume strip) */
    volume: analogJoin(31),
    speakerMute: digitalJoin(31),
    /** Mutes all microphones in the room at the same time */
    microphonesMute: digitalJoin(32),
    /** Discrete on/off: pulse 33 = on, 34 = off, feedback on 33 */
    echoCancellationOn: digitalJoin(33),
    echoCancellationOff: digitalJoin(34),
  },
  camera: {
    /** High while you push the button: the selected camera moves */
    up: digitalJoin(401),
    down: digitalJoin(402),
    left: digitalJoin(403),
    right: digitalJoin(404),
    zoomIn: digitalJoin(405),
    zoomOut: digitalJoin(406),
    /** Pulse: home position. Feedback 407 = the selected camera has a home position. */
    home: digitalJoin(407),
    homeAvailable: digitalJoin(408),
    /** One button for each camera, interlocked by the processor */
    select: digitalJoinRange({ first: 441, count: 2 }),
    names: serialJoinRange({ first: 441, count: 2 }),
    /** Tap = recall, hold = save. Feedback on the recall join = active preset. */
    presetRecall: digitalJoinRange({ first: 411, count: 4 }),
    presetSave: digitalJoinRange({ first: 421, count: 4 }),
    presetNames: serialJoinRange({ first: 411, count: 4 }),
    /** Speaker tracking on/off; the manual controls are locked while it is on */
    tracking: digitalJoin(431),
    /** Status text from the processor, for example "Preset 2" */
    position: serialJoin(401),
  },
  microphones: {
    /** One channel for each microphone: fader, mute, level and name */
    faders: analogJoinRange({ first: 301, count: 4 }),
    mutes: digitalJoinRange({ first: 301, count: 4 }),
    /** Level meters. The panel only reads them. */
    levels: analogJoinRange({ first: 311, count: 4 }),
    names: serialJoinRange({ first: 301, count: 4 }),
  },
});
