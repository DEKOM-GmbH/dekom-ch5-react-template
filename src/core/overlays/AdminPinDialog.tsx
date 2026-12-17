import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@heroui/react";
import { useEffect, useState } from "react";
import { strings } from "../../strings";
import type { DigitalJoin, SerialJoin } from "../joins";
import { sendJoin } from "../joins/joinStore";
import { useSerialJoin } from "../joins/useJoins";

export interface AdminPinDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The PIN from config.ts. The dialog uses it when the processor does not send a PIN. */
  fallbackPin: string;
  /** Optional serial join. The processor sends the PIN on it (only digits). */
  processorPinJoin?: SerialJoin;
  /** Closes after this number of seconds with no key press. 0 or no value = the dialog stays open. */
  timeoutSeconds?: number;
  /** The dialog pulses this join when the PIN is correct. The processor then shows the admin page. */
  enterAdminJoin: DigitalJoin;
}

const keypadDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Number pad for the admin PIN. It checks the PIN when the user types all the digits.
 * You can change a PIN from the processor on site. The panel does not need a new file.
 * The config PIN is the fallback. The PIN stops guests. It does not stop attackers.
 */
export function AdminPinDialog({
  isOpen,
  onOpenChange,
  fallbackPin,
  processorPinJoin,
  timeoutSeconds = 0,
  enterAdminJoin,
}: AdminPinDialogProps) {
  const [typedPin, setTypedPin] = useState("");
  const [isWrong, setIsWrong] = useState(false);
  // Counts the key presses. Thus, each press starts the timeout again.
  const [keyPressCount, setKeyPressCount] = useState(0);
  const processorPin = useSerialJoin(processorPinJoin).value;
  const pin = /^\d+$/.test(processorPin) ? processorPin : fallbackPin;

  const close = () => {
    setTypedPin("");
    setIsWrong(false);
    onOpenChange(false);
  };

  useEffect(() => {
    if (!isOpen || timeoutSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setTypedPin("");
      setIsWrong(false);
      onOpenChange(false);
    }, timeoutSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [isOpen, timeoutSeconds, keyPressCount, onOpenChange]);

  const typeDigit = (digit: string) => {
    setKeyPressCount((count) => count + 1);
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
    setKeyPressCount((count) => count + 1);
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
