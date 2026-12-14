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
  /** Pulsed only after the user confirmed */
  join: DigitalJoin;
  /** Feedback that marks the button as active. Default: the same join. */
  feedbackJoin?: DigitalJoin;
  activeColor?: ButtonProps["color"];
  confirmTitle: string;
  /** What happens, in one or two sentences ("Das Bild ist dann für alle Zuschauer sichtbar.") */
  confirmMessage: ReactNode;
  /** Text of the confirming button. Default: "Bestätigen". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** HeroUI color of the confirming button. Default: "primary". */
  confirmColor?: ButtonProps["color"];
  /** Ask only when this is true, e.g. only when switching on. Default: always. */
  isConfirmNeeded?: boolean;
}

/**
 * A button that asks first: sharing to a public display, recording, calling
 * out. Cheaper than hold-to-confirm when the user should read what happens.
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
