// Some feedback changes all the time on a real system: audio levels, call timers,
// room temperature. A periodic event sends a new value to an emulator-only analog
// event every few ms; a cue copies it to the real feedback with followAnalogInto().

export interface PeriodicAnalogEvent {
  /** Emulator-only event name, e.g. "emulator.level.1" */
  eventName: string;
  everyMs: number;
  /** Next value from the tick counter, e.g. a noisy level */
  nextValue: (tick: number) => number;
}

/** Current emulator feedback, for periodic events that depend on it (e.g. "while held") */
export function readEmulatorState(
  kind: "digital" | "analog",
  join: { name: string },
): number {
  const value = window.CrComLib.getState(
    kind === "digital" ? "boolean" : "number",
    join.name,
  );
  return Number(value ?? 0);
}

export function startPeriodicEvents(periodicEvents: PeriodicAnalogEvent[]) {
  for (const periodicEvent of periodicEvents) {
    let tick = 0;
    window.setInterval(() => {
      tick += 1;
      window.CrComLib.publishEvent(
        "number",
        periodicEvent.eventName,
        Math.round(periodicEvent.nextValue(tick)),
      );
    }, periodicEvent.everyMs);
  }
}
