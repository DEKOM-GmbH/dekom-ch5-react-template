import { Button, type ButtonProps } from "@heroui/react";
import { useEffect, useRef } from "react";
import { sendJoin, type DigitalJoin } from "../joins";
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
 * If the button goes away while you hold it (for example, the processor changes the page),
 * it sends the low. It sends the low only if this button sent the high. Thus, a join does not stay high.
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
  // The join that this button set high and did not release yet
  const heldJoin = useRef<DigitalJoin | undefined>(undefined);
  const feedback = useDigitalJoin(feedbackJoin ?? join);
  const { isVisible, isEnabled, isLoading } = useJoinState({
    visibleJoin,
    enabledJoin,
    loadingJoin,
  });

  const pressStart = () => {
    heldJoin.current = join;
    sendJoin.setHigh(join);
  };

  // Releases the join that this button pressed. This is correct also if the join prop changed during the hold.
  const pressEnd = () => {
    if (!heldJoin.current) return;
    sendJoin.setLow(heldJoin.current);
    heldJoin.current = undefined;
  };

  // Unmount while held: send the release. A button that is not held sends nothing.
  useEffect(() => pressEnd, []);

  return (
    <Button
      {...buttonProps}
      color={feedback.value ? activeColor : color}
      className={`${className} ${isVisible ? "" : "invisible"}`}
      isDisabled={isDisabled || !isEnabled}
      isLoading={isLoading}
      onPressStart={pressStart}
      onPressEnd={pressEnd}
    >
      {children}
    </Button>
  );
}
