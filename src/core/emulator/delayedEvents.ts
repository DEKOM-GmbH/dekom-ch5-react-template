// The CrComLib emulator reacts immediately. Real processors need time (projector warm-up,
// system start, DSP presets). With a delayed event, a scenario can say:
// "when feedback X comes on, wait N ms, then push internal button Y".
// A normal cue on Y then does the remaining work.

import type { DigitalJoin } from "../joins";

export interface DelayedEvent {
  /** The feedback (state) to monitor */
  whenDigitalStateTurnsOn: DigitalJoin;
  /** The time that the "processor" needs */
  delayMs: number;
  /** The internal event to pulse after the delay. Use onPress(...) in a cue to handle it. */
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
