import { useEffect, useState } from "react";
import type { AnalogJoin } from "./joinDefinitions";

// RCB ("ramp, change by") feedback: the processor sends a target value and a
// ramp time. It does not send each step, for example for a volume or a projector warm-up.
// CrComLib gives it as an object: { rcb: { value, time, startv, startt } }.

interface RampObject {
  rcb?: {
    value?: number | string;
    time?: number | string;
    startv?: number | string;
    startt?: number | string;
  };
}

const toNumber = (value: unknown, fallback: number) => {
  const number = typeof value === "string" ? parseFloat(value) : value;
  return typeof number === "number" && !Number.isNaN(number)
    ? number
    : fallback;
};

/** Analog feedback that moves smoothly while the processor ramps it */
export function useRampingJoin(join: AnalogJoin | undefined): number {
  const [currentValue, setCurrentValue] = useState(0);
  const name = join?.name;

  useEffect(() => {
    if (name === undefined) return;

    let animationFrame = 0;
    let latestValue = 0;

    const animateRamp = (ramp: Required<RampObject>["rcb"]) => {
      cancelAnimationFrame(animationFrame);
      const targetValue = toNumber(ramp.value, latestValue);
      const durationMs = toNumber(ramp.time, 0);
      const startValue = toNumber(ramp.startv, latestValue);
      const startTime = toNumber(ramp.startt, Date.now());

      const step = () => {
        const progress =
          durationMs <= 0
            ? 1
            : Math.min(1, (Date.now() - startTime) / durationMs);
        latestValue = Math.round(
          startValue + (targetValue - startValue) * progress,
        );
        setCurrentValue(latestValue);
        if (progress < 1) animationFrame = requestAnimationFrame(step);
      };
      step();
    };

    const subscriptionId = window.CrComLib.subscribeState(
      "object",
      name,
      (value: RampObject) => {
        if (value?.rcb) animateRamp(value.rcb);
      },
    );

    return () => {
      cancelAnimationFrame(animationFrame);
      window.CrComLib.unsubscribeState("object", name, subscriptionId);
    };
  }, [name]);

  return currentValue;
}
