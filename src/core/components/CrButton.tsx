import { Button, type ButtonProps } from "@heroui/react";
import type { DigitalJoin } from "../joins";
import { useDigitalJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrButtonProps
  extends
    Omit<ButtonProps, "onPressStart" | "onPressEnd" | "isLoading">,
    JoinStateProps {
  /** High while you hold the button, low on release (as a hard key) */
  join: DigitalJoin;
  /** Feedback that shows the button as active. Default: the same join. */
  feedbackJoin?: DigitalJoin;
  /** HeroUI color while the feedback is high. Default: "primary". */
  activeColor?: ButtonProps["color"];
}

/**
 * Momentary button: high on press, low on release. The feedback highlights it.
 * The component passes all other HeroUI Button props (size, variant, radius, startContent, ...) to HeroUI.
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
