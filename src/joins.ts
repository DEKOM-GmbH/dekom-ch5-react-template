// The joins of this project, with readable names.
// Start from the DEKOM defaults and override or add what this project needs.
import {
  analogJoin,
  defaultJoinMap,
  defineJoinMap,
  digitalJoin,
  serialJoin,
} from "./core/joins";

export const joinMap = defineJoinMap({
  ...defaultJoinMap,

  // Example override: this project's processor uses digital 91 for shutdown
  // power: { ...defaultJoinMap.power, shutdown: digitalJoin(91) },

  // Bottom navigation: the panel asks, the processor answers with the page join.
  // DEKOM convention: 21-24 for the main tabs.
  navigation: {
    presentation: digitalJoin(21),
    audio: digitalJoin(22),
  },
  townhall: {
    mtr: digitalJoin(301),
    directPresentation: digitalJoin(302),
  },
  audio: {
    volume: analogJoin(21),
    microphoneMute: digitalJoin(121),
    speakerMute: digitalJoin(122),
    /** Level meter, read-only */
    level: analogJoin(22),
    /** Discrete on/off: pulse 123 = on, 124 = off, feedback on 123 */
    echoCancellationOn: digitalJoin(123),
    echoCancellationOff: digitalJoin(124),
  },
  presentation: {
    sourceName: serialJoin(21),
  },
});
