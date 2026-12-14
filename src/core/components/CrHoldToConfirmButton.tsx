import { Button, type ButtonProps } from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import type { DigitalJoin } from "../joins";
import { sendJoin } from "../joins/joinStore";

export interface CrHoldToConfirmButtonProps extends Omit<
  ButtonProps,
  "onPressStart" | "onPressEnd" | "onPress"
> {
  /** Pulsed once the button was held long enough */
  join: DigitalJoin;
  /** How long to hold. Default 1500 ms. */
  holdMs?: number;
  /** Text while holding, e.g. "Halten…" */
  holdingLabel?: string;
}

/**
 * For actions that must not happen by accident (switch off the whole floor,
 * save a preset over an old one): the button fills up while held and only
 * pulses its join when full. Releasing early cancels.
 */
export function CrHoldToConfirmButton({
  join,
  holdMs = 1500,
  holdingLabel,
  children,
  className = "",
  ...buttonProps
}: CrHoldToConfirmButtonProps) {
  const [progress, setProgress] = useState(0);
  const animationFrame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(animationFrame.current), []);

  const startHolding = () => {
    const startTime = performance.now();
    const step = () => {
      const nextProgress = Math.min(
        1,
        (performance.now() - startTime) / holdMs,
      );
      setProgress(nextProgress);
      if (nextProgress < 1) {
        animationFrame.current = requestAnimationFrame(step);
      } else {
        sendJoin.pulse(join);
        window.setTimeout(() => setProgress(0), 400);
      }
    };
    animationFrame.current = requestAnimationFrame(step);
  };

  const stopHolding = () => {
    cancelAnimationFrame(animationFrame.current);
    setProgress((current) => (current < 1 ? 0 : current));
  };

  return (
    <Button
      {...buttonProps}
      className={`relative overflow-hidden ${className}`}
      onPressStart={startHolding}
      onPressEnd={stopHolding}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-black/20"
        style={{ width: `${progress * 100}%` }}
      />
      <span className="relative">
        {progress > 0 && progress < 1 && holdingLabel ? holdingLabel : children}
      </span>
    </Button>
  );
}
