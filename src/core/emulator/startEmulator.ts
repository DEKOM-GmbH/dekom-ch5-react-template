import type {
  IEmulatorScenario,
  TScenarioOnStart,
} from "@crestron/ch5-crcomlib";
import { startDelayedEvents, type DelayedEvent } from "./delayedEvents";
import {
  startPeriodicEvents,
  type PeriodicAnalogEvent,
} from "./periodicEvents";

export interface EmulatorOptions {
  scenario: IEmulatorScenario;
  delayedEvents?: DelayedEvent[];
  periodicEvents?: PeriodicAnalogEvent[];
  /**
   * Named start states. They override scenario.onStart. For example, "running" = the system
   * is already on. To select one, set VITE_EMULATOR_PRESET in .env.local.
   */
  startPresets?: Record<string, TScenarioOnStart[]>;
  presetName?: string;
}

let isEmulatorRunning = false;

/**
 * Starts the CrComLib emulator with a project scenario.
 * Only `npm run dev:emu` (Vite mode "emulator") calls it. A panel build does not call it.
 */
export function startEmulator({
  scenario,
  delayedEvents = [],
  periodicEvents = [],
  startPresets = {},
  presetName,
}: EmulatorOptions) {
  if (isEmulatorRunning) return;
  isEmulatorRunning = true;

  const preset = presetName ? startPresets[presetName] : undefined;
  if (presetName && !preset) {
    console.warn(
      `[Emulator] The preset "${presetName}" does not exist. Available presets: ${Object.keys(startPresets).join(", ") || "none"}`,
    );
  }

  const emulator = window.CrComLib.Ch5Emulator.getInstance();
  // Later entries have priority. Thus, the preset overrides the plain start state.
  emulator.loadScenario({
    ...scenario,
    onStart: [...(scenario.onStart ?? []), ...(preset ?? [])],
  });
  emulator.run();
  startDelayedEvents(delayedEvents);
  startPeriodicEvents(periodicEvents);

  console.info(
    `[Emulator] Running with ${scenario.cues.length} cues${preset ? `, preset "${presetName}"` : ""}. There is no connection to a processor.`,
  );
}
