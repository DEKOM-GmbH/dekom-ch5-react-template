import { Button, type ButtonProps } from "@heroui/react";
import type { AnalogJoin } from "../joins";
import { useAnalogJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrAnalogButtonProps
  extends Omit<ButtonProps, "onPress" | "isLoading" | "value">, JoinStateProps {
  /** The analog join that gets `value` on press */
  join: AnalogJoin;
  /** The value of this button, for example input 3 of a display */
  value: number;
  /** Feedback that shows the button as active when it is equal to `value`. Default: the same join. */
  feedbackJoin?: AnalogJoin;
  /** HeroUI color while active. Default: "primary". */
  activeColor?: ButtonProps["color"];
}

/**
 * One option of a value list on one analog join: input select, layout,
 * language. Two or more buttons on the same join operate as an interlock.
 * The processor does not need one digital join for each option.
 */
export function CrAnalogButton({
  join,
  value,
  feedbackJoin,
  activeColor = "primary",
  color = "default",
  visibleJoin,
  enabledJoin,
  loadingJoin,
  className = "",
  isDisabled = false,
  children,
  ...buttonProps
}: CrAnalogButtonProps) {
  const target = useAnalogJoin(join);
  const feedback = useAnalogJoin(feedbackJoin ?? join);
  const { isVisible, isEnabled, isLoading } = useJoinState({
    visibleJoin,
    enabledJoin,
    loadingJoin,
  });

  return (
    <Button
      {...buttonProps}
      color={feedback.value === value ? activeColor : color}
      className={`${className} ${isVisible ? "" : "invisible"}`}
      isDisabled={isDisabled || !isEnabled}
      isLoading={isLoading}
      onPress={() => target.set(value)}
    >
      {children}
    </Button>
  );
}
