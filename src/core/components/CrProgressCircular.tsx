import { CircularProgress, type CircularProgressProps } from "@heroui/react";
import type { AnalogJoin } from "../joins";
import { useAnalogJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";
import { useRampingJoin } from "../joins/useRampingJoin";

export interface CrProgressCircularProps
  extends
    Omit<CircularProgressProps, "value" | "minValue" | "maxValue">,
    Omit<JoinStateProps, "loadingJoin" | "enabledJoin"> {
  join: AnalogJoin;
  minimum?: number;
  maximum?: number;
  isRamping?: boolean;
}

/** Read-only analog feedback as a ring */
export function CrProgressCircular({
  join,
  minimum = 0,
  maximum = 65535,
  isRamping = false,
  visibleJoin,
  className = "",
  ...progressProps
}: CrProgressCircularProps) {
  const plainValue = useAnalogJoin(isRamping ? undefined : join).value;
  const rampingValue = useRampingJoin(isRamping ? join : undefined);
  const { isVisible } = useJoinState({ visibleJoin });

  return (
    <CircularProgress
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
