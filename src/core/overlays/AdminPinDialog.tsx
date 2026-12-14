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
  /** The PIN from config.ts; used whenever the processor sends none */
  fallbackPin: string;
  /** Optional serial join on which the processor sends the PIN (digits only) */
  processorPinJoin?: SerialJoin;
  /** Close after this many seconds without a key press; 0 or left out = stay open */
  timeoutSeconds?: number;
  /** Pulsed when the PIN is right; the processor then shows the admin page */
  enterAdminJoin: DigitalJoin;
}

const keypadDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Number pad for the admin PIN. Checks as soon as enough digits are typed.
 * A PIN from the processor can be changed on site without a new panel file;
 * the config PIN is the fallback. Either way it keeps guests out, not attackers.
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
  // Counts key presses, so every press restarts the timeout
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
