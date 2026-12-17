// On a real system, some feedback changes continuously: audio levels, call timers,
// room temperature. A periodic event sends a new value to an analog event of the
// emulator at a short interval. A cue copies it to the real feedback with followAnalogInto().

export interface PeriodicAnalogEvent {
  /** The name of an event that only the emulator uses, for example "emulator.level.1" */
  eventName: string;
  everyMs: number;
  /** The next value from the tick counter, for example a level with noise */
  nextValue: (tick: number) => number;
}

/** The current emulator feedback, for periodic events that use it (for example "while held") */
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
