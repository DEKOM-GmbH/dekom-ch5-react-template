import {
  Mic01Icon,
  MicOff01Icon,
  VolumeHighIcon,
  VolumeOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useDigitalJoin } from "../joins/useJoins";
import { CrButton, type CrButtonProps } from "./CrButton";

export interface CrMuteButtonProps extends Omit<
  CrButtonProps,
  "children" | "isIconOnly"
> {
  /** The icon pair that the button shows */
  device: "microphone" | "speaker";
  iconSize?: number;
}

const accessibleNames = {
  microphone: "Mikrofon stummschalten",
  speaker: "Lautsprecher stummschalten",
};

const icons = {
  microphone: { muted: MicOff01Icon, unmuted: Mic01Icon },
  speaker: { muted: VolumeOffIcon, unmuted: VolumeHighIcon },
};

/** Icon button for microphone or speaker mute. Feedback high = muted (red). */
export function CrMuteButton({
  device,
  iconSize = 32,
  activeColor = "danger",
  ...buttonProps
}: CrMuteButtonProps) {
  const isMuted = useDigitalJoin(
    buttonProps.feedbackJoin ?? buttonProps.join,
  ).value;
  const icon = isMuted ? icons[device].muted : icons[device].unmuted;

  return (
    <CrButton
      aria-label={accessibleNames[device]}
      {...buttonProps}
      activeColor={activeColor}
      isIconOnly
    >
      <HugeiconsIcon icon={icon} size={iconSize} />
    </CrButton>
  );
}
