import { Button, type ButtonProps } from "@heroui/react";
import { useEffect, useRef, useState } from "react";
import type { DigitalJoin } from "../joins";
import { sendJoin } from "../joins/joinStore";
import { useDigitalJoin } from "../joins/useJoins";

export interface CrPresetButtonProps extends Omit<
  ButtonProps,
  "onPressStart" | "onPressEnd" | "onPress"
> {
  /** The button pulses this join on a short tap */
  recallJoin: DigitalJoin;
  /** The button pulses this join after you hold it for `saveAfterMs` */
  saveJoin: DigitalJoin;
  /** High = this preset is active. Default: recallJoin. */
  feedbackJoin?: DigitalJoin;
  /** Default 2000 ms. This is the usual time for camera presets. */
  saveAfterMs?: number;
  /** The button shows this text for a short time after a save. Default "Gespeichert". */
  savedLabel?: string;
}

/** Tap to recall, hold to save: for camera presets, audio presets and matrix presets */
export function CrPresetButton({
  recallJoin,
  saveJoin,
  feedbackJoin,
  saveAfterMs = 2000,
  savedLabel = "Gespeichert",
  children,
  color = "default",
  ...buttonProps
}: CrPresetButtonProps) {
  const isActive = useDigitalJoin(feedbackJoin ?? recallJoin).value;
  const [justSaved, setJustSaved] = useState(false);
  const saveTimer = useRef<number | undefined>(undefined);
  const wasSaved = useRef(false);

  useEffect(() => () => window.clearTimeout(saveTimer.current), []);

  return (
    <Button
      {...buttonProps}
      color={justSaved ? "success" : isActive ? "primary" : color}
      onPressStart={() => {
        wasSaved.current = false;
        saveTimer.current = window.setTimeout(() => {
          wasSaved.current = true;
          sendJoin.pulse(saveJoin);
          setJustSaved(true);
          window.setTimeout(() => setJustSaved(false), 1200);
        }, saveAfterMs);
      }}
      onPressEnd={() => {
        window.clearTimeout(saveTimer.current);
        if (!wasSaved.current) sendJoin.pulse(recallJoin);
      }}
    >
      {justSaved ? savedLabel : children}
    </Button>
  );
}
