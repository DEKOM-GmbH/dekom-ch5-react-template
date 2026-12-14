import { emulatorScenario, emulatorDelayedEvents } from "./scenario";
import { startDelayedEvents } from "./delayedEvents";

let isEmulatorRunning = false;

/**
 * Starts the CrComLib emulator with this project's scenario.
 * Only called in `npm run dev:emu` (Vite mode "emulator"), never in a panel build.
 */
export function startEmulator() {
  if (isEmulatorRunning) return;
  isEmulatorRunning = true;

  const emulator = window.CrComLib.Ch5Emulator.getInstance();
  emulator.loadScenario(emulatorScenario);
  emulator.run();
  startDelayedEvents(emulatorDelayedEvents);

  console.info(
    `[Emulator] Running with ${emulatorScenario.cues.length} cues. No processor connection is made.`,
  );
}
