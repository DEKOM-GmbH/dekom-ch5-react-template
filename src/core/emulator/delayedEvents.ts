// The CrComLib emulator reacts instantly; real processors take time (projector warm-up,
// system start, DSP presets). A delayed event lets a scenario say:
// "when feedback X turns on, wait N ms, then press internal button Y",
// and a normal cue on Y finishes the job.

import type { DigitalJoin } from "../joins";

export interface DelayedEvent {
  /** Feedback (state) to watch */
  whenDigitalStateTurnsOn: DigitalJoin;
  /** How long the "processor" takes */
  delayMs: number;
  /** Internal event to pulse afterwards; handle it with onPress(...) in a cue */
  thenPulseEvent: string;
}

export function startDelayedEvents(delayedEvents: DelayedEvent[]) {
  for (const delayedEvent of delayedEvents) {
    window.CrComLib.subscribeState(
      "boolean",
      delayedEvent.whenDigitalStateTurnsOn.name,
      (isOn: boolean) => {
        if (!isOn) return;
        window.setTimeout(() => {
          window.CrComLib.publishEvent(
            "boolean",
            delayedEvent.thenPulseEvent,
            true,
          );
          window.CrComLib.publishEvent(
            "boolean",
            delayedEvent.thenPulseEvent,
            false,
          );
        }, delayedEvent.delayMs);
      },
    );
  }
}
