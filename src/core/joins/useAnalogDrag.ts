import { useEffect, useRef, useState } from "react";
import type { AnalogJoin } from "./joinDefinitions";
import { useAnalogJoin } from "./useJoins";

/**
 * Shared logic of every draggable analog control (slider, knob):
 * - while dragging, the control shows its own value and sends at most every `sendIntervalMs`
 * - on release it sends the final value and follows the processor's feedback again
 */
export function useAnalogDrag({
  join,
  feedbackJoin,
  sendIntervalMs = 100,
}: {
  join: AnalogJoin;
  feedbackJoin?: AnalogJoin;
  sendIntervalMs?: number;
}) {
  const output = useAnalogJoin(join);
  const feedback = useAnalogJoin(feedbackJoin ?? join);
  const [dragValue, setDragValue] = useState<number | undefined>(undefined);
  const lastSendTime = useRef(0);
  const pendingSend = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(pendingSend.current), []);

  const drag = (value: number) => {
    setDragValue(value);
    window.clearTimeout(pendingSend.current);
    const waitMs = lastSendTime.current + sendIntervalMs - Date.now();
    if (waitMs <= 0) {
      lastSendTime.current = Date.now();
      output.set(value);
    } else {
      pendingSend.current = window.setTimeout(() => {
        lastSendTime.current = Date.now();
        output.set(value);
      }, waitMs);
    }
  };

  const release = (value: number) => {
    window.clearTimeout(pendingSend.current);
    output.set(value);
    setDragValue(undefined);
  };

  return {
    /** What the control should show right now */
    shownValue: dragValue ?? feedback.value,
    isDragging: dragValue !== undefined,
    drag,
    release,
  };
}
