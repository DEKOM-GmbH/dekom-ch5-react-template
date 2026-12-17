import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { strings } from "../../strings";
import type { DigitalJoin } from "../joins";
import { sendJoin } from "../joins/joinStore";

export interface ShutdownDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The dialog pulses this join when the user confirms */
  shutdownJoin: DigitalJoin;
}

/** "Switch off?" dialog. Confirm pulses the shutdown join and closes the dialog. */
export function ShutdownDialog({
  isOpen,
  onOpenChange,
  shutdownJoin,
}: ShutdownDialogProps) {
  const confirmShutdown = () => {
    sendJoin.pulse(shutdownJoin);
    onOpenChange(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="xl"
      placement="center"
    >
      <ModalContent>
        <ModalHeader className="justify-center text-xl">
          {strings.shutdown.question}
        </ModalHeader>
        <ModalBody />
        <ModalFooter className="grid grid-cols-2 gap-4">
          <Button size="lg" onPress={() => onOpenChange(false)}>
            {strings.shutdown.cancel}
          </Button>
          <Button size="lg" color="danger" onPress={confirmShutdown}>
            {strings.shutdown.confirm}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
