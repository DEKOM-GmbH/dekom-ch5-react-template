// The joins of this project, with readable names.
// Start from the DEKOM defaults and override or add what this project needs.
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

  // Example override: this project's processor uses digital 91 for shutdown
  // power: { ...defaultJoinMap.power, shutdown: digitalJoin(91) },

  // Bottom navigation: the panel asks, the processor answers with the page join.
  // DEKOM convention: 21-24 for the main tabs.
  navigation: {
    presentation: digitalJoin(21),
    microphones: digitalJoin(22),
  },
  presentation: {
    /** One button per source, interlocked by the processor */
    sources: digitalJoinRange({ first: 101, count: 4 }),
    /** Source names, so a renamed input needs no new panel file */
    sourceNames: serialJoinRange({ first: 101, count: 4 }),
    /** High while the input sees a signal (green dot) */
    sourceHasSignal: digitalJoinRange({ first: 111, count: 4 }),
    /** Press: switch the source off (blank the display) */
    sourceOff: digitalJoin(109),
    /** Name of the source on the display, for the status line */
    activeSourceName: serialJoin(21),
    /** Discrete display power: pulse 121 = on, 122 = off, feedback on 121 */
    displayOn: digitalJoin(121),
    displayOff: digitalJoin(122),
    /** Display warm-up 0..65535 after switching on */
    displayWarmup: analogJoin(121),
  },
  audio: {
    /** Media volume, on every main page (volume strip) */
    volume: analogJoin(31),
    speakerMute: digitalJoin(31),
    /** Mutes every microphone in the room at once */
    microphonesMute: digitalJoin(32),
    /** Discrete on/off: pulse 33 = on, 34 = off, feedback on 33 */
    echoCancellationOn: digitalJoin(33),
    echoCancellationOff: digitalJoin(34),
  },
  microphones: {
    /** One channel per microphone: fader, mute, level and name */
    faders: analogJoinRange({ first: 301, count: 4 }),
    mutes: digitalJoinRange({ first: 301, count: 4 }),
    /** Level meters, read-only */
    levels: analogJoinRange({ first: 311, count: 4 }),
    names: serialJoinRange({ first: 301, count: 4 }),
  },
});
