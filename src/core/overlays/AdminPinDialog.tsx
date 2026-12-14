import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@heroui/react";
import { useState } from "react";
import { strings } from "../../strings";
import type { DigitalJoin } from "../joins";
import { sendJoin } from "../joins/joinStore";

export interface AdminPinDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The PIN from config.ts */
  pin: string;
  /** Pulsed when the PIN is right; the processor then shows the admin page */
  enterAdminJoin: DigitalJoin;
}

const keypadDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Number pad for the admin PIN. Checks as soon as enough digits are typed.
 * The PIN lives in the panel code, so it keeps guests out, not attackers.
 */
export function AdminPinDialog({
  isOpen,
  onOpenChange,
  pin,
  enterAdminJoin,
}: AdminPinDialogProps) {
  const [typedPin, setTypedPin] = useState("");
  const [isWrong, setIsWrong] = useState(false);

  const close = () => {
    setTypedPin("");
    setIsWrong(false);
    onOpenChange(false);
  };

  const typeDigit = (digit: string) => {
    const nextPin = (typedPin + digit).slice(0, pin.length);
    setIsWrong(false);
    if (nextPin.length < pin.length) {
      setTypedPin(nextPin);
      return;
    }
    if (nextPin === pin) {
      sendJoin.pulse(enterAdminJoin);
      close();
    } else {
      setTypedPin("");
      setIsWrong(true);
    }
  };

  const clear = () => {
    setTypedPin("");
    setIsWrong(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => (nextIsOpen ? onOpenChange(true) : close())}
      size="sm"
      placement="center"
    >
      <ModalContent>
        <ModalHeader className="flex-col items-center gap-1">
          <span className="text-xl">{strings.adminPin.title}</span>
          <span className="text-sm font-normal text-stone-500">
            {isWrong ? strings.adminPin.wrong : strings.adminPin.description}
          </span>
        </ModalHeader>
        <ModalBody className="pb-6">
          <div
            aria-label="PIN"
            className={`mb-2 flex justify-center gap-3 ${isWrong ? "text-danger" : ""}`}
          >
            {Array.from({ length: pin.length }, (_, index) => (
              <span
                key={index}
                className={`size-4 rounded-full border-2 border-current ${index < typedPin.length ? "bg-current" : ""}`}
              />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {keypadDigits.map((digit) => (
              <Button
                key={digit}
                size="lg"
                className="h-16 text-2xl"
                onPress={() => typeDigit(digit)}
              >
                {digit}
              </Button>
            ))}
            <Button size="lg" className="h-16" variant="flat" onPress={clear}>
              {strings.adminPin.clear}
            </Button>
            <Button
              size="lg"
              className="h-16 text-2xl"
              onPress={() => typeDigit("0")}
            >
              0
            </Button>
            <Button size="lg" className="h-16" variant="flat" onPress={close}>
              {strings.adminPin.cancel}
            </Button>
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
