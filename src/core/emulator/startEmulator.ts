import type { IEmulatorScenario } from "@crestron/ch5-crcomlib";
import { startDelayedEvents, type DelayedEvent } from "./delayedEvents";
import {
  startPeriodicEvents,
  type PeriodicAnalogEvent,
} from "./periodicEvents";

let isEmulatorRunning = false;

/**
 * Starts the CrComLib emulator with a project scenario.
 * Only called in `npm run dev:emu` (Vite mode "emulator"), never in a panel build.
 */
export function startEmulator(
  scenario: IEmulatorScenario,
  delayedEvents: DelayedEvent[] = [],
  periodicEvents: PeriodicAnalogEvent[] = [],
) {
  if (isEmulatorRunning) return;
  isEmulatorRunning = true;

  const emulator = window.CrComLib.Ch5Emulator.getInstance();
  emulator.loadScenario(scenario);
  emulator.run();
  startDelayedEvents(delayedEvents);
  startPeriodicEvents(periodicEvents);

  console.info(
    `[Emulator] Running with ${scenario.cues.length} cues. No processor connection is made.`,
  );
}
