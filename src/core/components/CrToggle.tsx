import { Switch, type SwitchProps } from "@heroui/react";
import type { DigitalJoin } from "../joins";
import { useDigitalJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrToggleProps
  extends
    Omit<
      SwitchProps,
      "isSelected" | "defaultSelected" | "onValueChange" | "isDisabled"
    >,
    Omit<JoinStateProps, "loadingJoin"> {
  /** Pulsed on every touch: the processor toggles. Use this or onJoin + offJoin. */
  join?: DigitalJoin;
  /** Pulsed to switch on (discrete on/off logic) */
  onJoin?: DigitalJoin;
  /** Pulsed to switch off */
  offJoin?: DigitalJoin;
  /** High = switched on. Default: join, otherwise onJoin. */
  feedbackJoin?: DigitalJoin;
}

/** On/off switch that only shows what the processor reports */
export function CrToggle({
  join,
  onJoin,
  offJoin,
  feedbackJoin,
  visibleJoin,
  enabledJoin,
  className = "",
  ...switchProps
}: CrToggleProps) {
  const toggle = useDigitalJoin(join);
  const switchOn = useDigitalJoin(onJoin);
  const switchOff = useDigitalJoin(offJoin);
  const feedback = useDigitalJoin(feedbackJoin ?? join ?? onJoin);
  const { isVisible, isEnabled } = useJoinState({ visibleJoin, enabledJoin });

  return (
    <Switch
      size="lg"
      {...switchProps}
      className={`${className} ${isVisible ? "" : "invisible"}`}
      isDisabled={!isEnabled}
      isSelected={feedback.value}
      onValueChange={(wantsOn) => {
        if (join) toggle.pulse();
        else if (wantsOn) switchOn.pulse();
        else switchOff.pulse();
      }}
    />
  );
}
