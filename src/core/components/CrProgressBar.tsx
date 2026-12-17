import { Progress, type ProgressProps } from "@heroui/react";
import type { AnalogJoin } from "../joins";
import { useAnalogJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";
import { useRampingJoin } from "../joins/useRampingJoin";

export interface CrProgressBarProps
  extends
    Omit<ProgressProps, "value" | "minValue" | "maxValue">,
    Omit<JoinStateProps, "loadingJoin" | "enabledJoin"> {
  join: AnalogJoin;
  minimum?: number;
  maximum?: number;
  /** Animates RCB ramps from the processor (for example, warm-up timers) */
  isRamping?: boolean;
}

/** Shows analog feedback as a bar: levels, start-up progress, timers */
export function CrProgressBar({
  join,
  minimum = 0,
  maximum = 65535,
  isRamping = false,
  visibleJoin,
  className = "",
  ...progressProps
}: CrProgressBarProps) {
  const plainValue = useAnalogJoin(isRamping ? undefined : join).value;
  const rampingValue = useRampingJoin(isRamping ? join : undefined);
  const { isVisible } = useJoinState({ visibleJoin });

  return (
    <Progress
      aria-label="Fortschritt"
      size="lg"
      showValueLabel
      {...progressProps}
      className={`${className} ${isVisible ? "" : "invisible"}`}
      minValue={minimum}
      maxValue={maximum}
      value={isRamping ? rampingValue : plainValue}
    />
  );
}
