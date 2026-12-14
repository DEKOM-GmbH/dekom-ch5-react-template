import {
  analogJoin,
  defineJoinMap,
  digitalJoin,
  serialJoin,
} from "./joinDefinitions";

/**
 * DEKOM standard joins, as used across past projects.
 * A project spreads this map in src/joins.ts and overrides only what differs.
 */
export const defaultJoinMap = defineJoinMap({
  system: {
    /** Analog page join: the processor decides which page is shown */
    currentPage: analogJoin(1),
    /** High once the processor program is running */
    processorReady: digitalJoin(4),
    /** Reserved join set by the panel firmware when the processor is unreachable */
    controlSystemOffline: digitalJoin("Csig.Control_Systems_Offline_fb"),
  },
  power: {
    /** Press: switch the system on */
    start: digitalJoin(11),
    /** Feedback: system is starting (loading page) */
    starting: digitalJoin(15),
    /** Feedback: start-up progress 0..65535 */
    startupProgress: analogJoin(15),
    /** Press: switch the system off (after the confirm dialog) */
    shutdown: digitalJoin(99),
  },
  admin: {
    /** Pulsed after the correct PIN was entered */
    enter: digitalJoin(6),
    /** Pulsed when leaving the admin pages */
    leave: digitalJoin(7),
    /** Optional: the processor sends the admin PIN; empty = config.ts admin.pin */
    processorPin: serialJoin(6),
  },
  room: {
    /** Room name shown in the top bar */
    title: serialJoin(1),
  },
});
