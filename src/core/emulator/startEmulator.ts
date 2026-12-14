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
   * Named start states laid over scenario.onStart, e.g. "running" = system
   * already on. Pick one with VITE_EMULATOR_PRESET in .env.local.
   */
  startPresets?: Record<string, TScenarioOnStart[]>;
  presetName?: string;
}

let isEmulatorRunning = false;

/**
 * Starts the CrComLib emulator with a project scenario.
 * Only called in `npm run dev:emu` (Vite mode "emulator"), never in a panel build.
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
      `[Emulator] Unknown preset "${presetName}". Known: ${Object.keys(startPresets).join(", ") || "none"}`,
    );
  }

  const emulator = window.CrComLib.Ch5Emulator.getInstance();
  // Later entries win, so the preset overrides the plain start state
  emulator.loadScenario({
    ...scenario,
    onStart: [...(scenario.onStart ?? []), ...(preset ?? [])],
  });
  emulator.run();
  startDelayedEvents(delayedEvents);
  startPeriodicEvents(periodicEvents);

  console.info(
    `[Emulator] Running with ${scenario.cues.length} cues${preset ? `, preset "${presetName}"` : ""}. No processor connection is made.`,
  );
}
