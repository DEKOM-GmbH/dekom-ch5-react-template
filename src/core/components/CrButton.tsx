import { Button, type ButtonProps } from "@heroui/react";
import type { DigitalJoin } from "../joins";
import { useDigitalJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrButtonProps
  extends
    Omit<ButtonProps, "onPressStart" | "onPressEnd" | "isLoading">,
    JoinStateProps {
  /** Sent high while the button is held, low on release (like a hard key) */
  join: DigitalJoin;
  /** Feedback that marks the button as active. Default: the same join. */
  feedbackJoin?: DigitalJoin;
  /** HeroUI color while the feedback is high. Default: "primary". */
  activeColor?: ButtonProps["color"];
}

/**
 * Momentary button: high on press, low on release, highlighted by feedback.
 * All other HeroUI Button props (size, variant, radius, startContent, ...) pass through.
 */
export function CrButton({
  join,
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
}: CrButtonProps) {
  const press = useDigitalJoin(join);
  const feedback = useDigitalJoin(feedbackJoin ?? join);
  const { isVisible, isEnabled, isLoading } = useJoinState({
    visibleJoin,
    enabledJoin,
    loadingJoin,
  });

  return (
    <Button
      {...buttonProps}
      color={feedback.value ? activeColor : color}
      className={`${className} ${isVisible ? "" : "invisible"}`}
      isDisabled={isDisabled || !isEnabled}
      isLoading={isLoading}
      onPressStart={press.setHigh}
      onPressEnd={press.setLow}
    >
      {children}
    </Button>
  );
}
