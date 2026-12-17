import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  type ButtonProps,
} from "@heroui/react";
import { useState, type ReactNode } from "react";
import type { DigitalJoin } from "../joins";
import { useDigitalJoin } from "../joins/useJoins";

export interface CrConfirmButtonProps extends Omit<ButtonProps, "onPress"> {
  /** The button pulses this join only after the user confirms */
  join: DigitalJoin;
  /** Feedback that shows the button as active. Default: the same join. */
  feedbackJoin?: DigitalJoin;
  activeColor?: ButtonProps["color"];
  confirmTitle: string;
  /** The result of the action, in one or two sentences ("Das Bild ist dann für alle Zuschauer sichtbar.") */
  confirmMessage: ReactNode;
  /** The text of the confirm button. Default: "Bestätigen". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** The HeroUI color of the confirm button. Default: "primary". */
  confirmColor?: ButtonProps["color"];
  /** Asks only when this is true, for example only for the switch-on action. Default: always. */
  isConfirmNeeded?: boolean;
}

/**
 * A button that asks first: for example, to share to a public display, to record, or to
 * make a call. Use it instead of hold-to-confirm when the user must read the result first.
 */
export function CrConfirmButton({
  join,
  feedbackJoin,
  activeColor = "primary",
  color = "default",
  confirmTitle,
  confirmMessage,
  confirmLabel = "Bestätigen",
  cancelLabel = "Abbrechen",
  confirmColor = "primary",
  isConfirmNeeded = true,
  children,
  ...buttonProps
}: CrConfirmButtonProps) {
  const [isAsking, setAsking] = useState(false);
  const press = useDigitalJoin(join);
  const feedback = useDigitalJoin(feedbackJoin ?? join);

  const confirm = () => {
    setAsking(false);
    press.pulse();
  };

  return (
    <>
      <Button
        {...buttonProps}
        color={feedback.value ? activeColor : color}
        onPress={() => (isConfirmNeeded ? setAsking(true) : press.pulse())}
      >
        {children}
      </Button>
      <Modal
        isOpen={isAsking}
        onOpenChange={setAsking}
        size="lg"
        placement="center"
      >
        <ModalContent>
          <ModalHeader className="text-xl">{confirmTitle}</ModalHeader>
          <ModalBody className="text-lg">{confirmMessage}</ModalBody>
          <ModalFooter>
            <Button size="lg" onPress={() => setAsking(false)}>
              {cancelLabel}
            </Button>
            <Button size="lg" color={confirmColor} onPress={confirm}>
              {confirmLabel}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
