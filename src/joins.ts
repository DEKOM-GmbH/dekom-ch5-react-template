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

  // Digital page joins of the demo pages. Phase 3 replaces them with
  // the analog page join (system.currentPage).
  pages: {
    start: digitalJoin(50),
    mode: digitalJoin(51),
    audio: digitalJoin(52),
  },
  navigation: {
    back: digitalJoin(204),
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
