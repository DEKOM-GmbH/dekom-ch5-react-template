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
  /** The switch pulses this join on each touch. The processor toggles the state. Use this join or onJoin + offJoin. */
  join?: DigitalJoin;
  /** The switch pulses this join to switch on (discrete on/off logic) */
  onJoin?: DigitalJoin;
  /** The switch pulses this join to switch off */
  offJoin?: DigitalJoin;
  /** High = on. Default: join, or else onJoin. */
  feedbackJoin?: DigitalJoin;
}

/** On/off switch. It shows only the state that the processor sends. */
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
