import { Button, type ButtonProps } from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import type { DigitalJoin } from "../joins";
import { sendJoin } from "../joins/joinStore";

export interface CrHoldToConfirmButtonProps extends Omit<
  ButtonProps,
  "onPressStart" | "onPressEnd" | "onPress"
> {
  /** The button pulses this join after you hold it for the full time */
  join: DigitalJoin;
  /** The hold time. Default 1500 ms. */
  holdMs?: number;
  /** The text while you hold the button, for example "Halten…" */
  holdingLabel?: string;
}

/**
 * For actions that must not occur by accident (switch off the full floor,
 * write a preset over an old preset). The button fills while you hold it. It
 * pulses its join only when it is full. If you release it too early, it cancels the action.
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
