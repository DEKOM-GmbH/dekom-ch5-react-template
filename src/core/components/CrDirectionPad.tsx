import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";
import type { DigitalJoin } from "../joins";
import { CrButton } from "./CrButton";

export interface CrDirectionPadProps {
  /** High while you push it: the camera moves while your finger is on the button */
  upJoin: DigitalJoin;
  downJoin: DigitalJoin;
  leftJoin: DigitalJoin;
  rightJoin: DigitalJoin;
  /** Optional center button, for example "home" or "OK" */
  centerJoin?: DigitalJoin;
  centerLabel?: ReactNode;
  /** Set to false to hide the center button. Use this when the device has no function for it. Default: true. */
  showCenterButton?: boolean;
  /** High = the center button is visible. Use this when the processor knows if the selected device has a home function. */
  centerVisibleJoin?: DigitalJoin;
  /** Disables the full pad, for example while auto tracking moves the camera */
  isDisabled?: boolean;
  className?: string;
}

/** Four-way pad for PTZ cameras and menu navigation */
export function CrDirectionPad({
  upJoin,
  downJoin,
  leftJoin,
  rightJoin,
  centerJoin,
  centerLabel,
  showCenterButton = true,
  centerVisibleJoin,
  isDisabled = false,
  className = "",
}: CrDirectionPadProps) {
  const directionButton = (
    join: DigitalJoin,
    icon: typeof ArrowUp01Icon,
    label: string,
    placement: string,
  ) => (
    <CrButton
      join={join}
      aria-label={label}
      isIconOnly
      isDisabled={isDisabled}
      variant="light"
      radius="full"
      className={`size-16 ${placement}`}
    >
      <HugeiconsIcon icon={icon} size={36} />
    </CrButton>
  );

  return (
    <div
      className={`grid size-56 grid-cols-3 grid-rows-3 place-items-center rounded-full bg-default-100 p-2 shadow-inner ${className}`}
    >
      {directionButton(
        upJoin,
        ArrowUp01Icon,
        "Hoch",
        "col-start-2 row-start-1",
      )}
      {directionButton(
        leftJoin,
        ArrowLeft01Icon,
        "Links",
        "col-start-1 row-start-2",
      )}
      {centerJoin && showCenterButton && (
        <CrButton
          join={centerJoin}
          visibleJoin={centerVisibleJoin}
          isDisabled={isDisabled}
          radius="full"
          className="col-start-2 row-start-2 size-16 min-w-0 bg-content1 shadow"
        >
          {centerLabel}
        </CrButton>
      )}
      {directionButton(
        rightJoin,
        ArrowRight01Icon,
        "Rechts",
        "col-start-3 row-start-2",
      )}
      {directionButton(
        downJoin,
        ArrowDown01Icon,
        "Runter",
        "col-start-2 row-start-3",
      )}
    </div>
  );
}
