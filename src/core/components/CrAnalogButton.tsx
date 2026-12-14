import { Button, type ButtonProps } from "@heroui/react";
import type { AnalogJoin } from "../joins";
import { useAnalogJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrAnalogButtonProps
  extends Omit<ButtonProps, "onPress" | "isLoading" | "value">, JoinStateProps {
  /** Analog join that receives `value` on press */
  join: AnalogJoin;
  /** The value this button stands for, e.g. input 3 of a display */
  value: number;
  /** Feedback that marks the button as active when it equals `value`. Default: the same join. */
  feedbackJoin?: AnalogJoin;
  /** HeroUI color while active. Default: "primary". */
  activeColor?: ButtonProps["color"];
}

/**
 * One choice of a value list on a single analog join: input select, layout,
 * language. Several buttons on the same join act as an interlock without
 * the processor needing one digital join per choice.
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
