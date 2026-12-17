import {
  analogJoin,
  defineJoinMap,
  digitalJoin,
  serialJoin,
} from "./joinDefinitions";

/**
 * DEKOM standard joins, from past projects.
 * A project spreads this map in src/joins.ts and overrides only the joins that are different.
 */
export const defaultJoinMap = defineJoinMap({
  system: {
    /** Analog page join: the processor selects the page that the panel shows */
    currentPage: analogJoin(1),
    /** High when the processor program runs */
    processorReady: digitalJoin(4),
    /** Reserved join. The panel firmware sets it when the panel cannot reach the processor. */
    controlSystemOffline: digitalJoin("Csig.Control_Systems_Offline_fb"),
  },
  power: {
    /** Press: switches the system on */
    start: digitalJoin(11),
    /** Feedback: the system starts (loading page) */
    starting: digitalJoin(15),
    /** Feedback: start-up progress 0..65535 */
    startupProgress: analogJoin(15),
    /** Press: switches the system off (after the confirm dialog) */
    shutdown: digitalJoin(99),
  },
  admin: {
    /** The panel pulses this join after a user enters the correct PIN */
    enter: digitalJoin(6),
    /** The panel pulses this join when the user leaves the admin pages */
    leave: digitalJoin(7),
    /** Optional: the processor sends the admin PIN. If empty, the panel uses admin.pin from config.ts. */
    processorPin: serialJoin(6),
  },
  room: {
    /** The room name in the top bar */
    title: serialJoin(1),
  },
});
