import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import {
  Calendar03Icon,
  CallEnd01Icon,
  CallIcon,
  CastIcon,
  ComputerIcon,
  LaptopIcon,
  Mic01Icon,
  MicOff01Icon,
  Video01Icon,
  VideoOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { useState } from "react";
import {
  CrButton,
  CrConfirmButton,
  CrSerialText,
  OnScreenKeyboard,
} from "../../core/components";
import {
  sendJoin,
  useAnalogJoin,
  useDigitalJoin,
  useDigitalJoinValues,
  type DigitalJoin,
} from "../../core/joins";
import { showcaseJoinMap } from "../showcaseJoins";

const { conferencing, meeting } = showcaseJoinMap;
const teamsColor = "bg-[#5b5fc7] text-white";
const shareSources = [
  { label: "Laptop HDMI", icon: LaptopIcon },
  { label: "ClickShare", icon: CastIcon },
  { label: "Raum-PC", icon: ComputerIcon },
];

const formatDuration = (totalSeconds: number) =>
  `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;

/** The video address that the user types on the panel. The panel sends it only with "Anrufen". */
function DialAddressDialog({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const [address, setAddress] = useState("");

  const call = () => {
    sendJoin.set(conferencing.dialString, address);
    sendJoin.pulse(conferencing.dial);
    onOpenChange(false);
    setAddress("");
  };

  const typeKey = (key: string) => {
    if (key === "Backspace") setAddress(address.slice(0, -1));
    else if (key === "Enter") call();
    else setAddress(address + key);
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="4xl">
      <ModalContent>
        <ModalHeader>Video-Adresse anrufen</ModalHeader>
        <ModalBody className="gap-4">
          <div className="flex h-14 items-center rounded-xl bg-default-100 px-4 font-mono text-2xl">
            {address || (
              <span className="text-stone-400">name@firma.de oder Nummer</span>
            )}
          </div>
          <OnScreenKeyboard onKey={typeKey} />
        </ModalBody>
        <ModalFooter>
          <Button size="lg" onPress={() => onOpenChange(false)}>
            Abbrechen
          </Button>
          <Button
            size="lg"
            color="success"
            className="text-white"
            isDisabled={!address}
            onPress={call}
            startContent={<HugeiconsIcon icon={CallIcon} size={22} />}
          >
            Anrufen
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

/** Before the meeting: the next meeting, and one button to join */
function MeetingLobby() {
  const [isDialOpen, setDialOpen] = useState(false);

  return (
    <CardBody className="items-center justify-center gap-8 p-8">
      <div className="flex w-full max-w-xl flex-col gap-2 rounded-2xl bg-default-100 p-6">
        <span className="flex items-center gap-2 text-sm font-medium text-stone-500">
          <HugeiconsIcon icon={Calendar03Icon} size={18} />
          Nächstes Meeting in diesem Raum
        </span>
        <CrSerialText
          join={meeting.nextTitle}
          fallback="Keine Meetings geplant"
          className="text-3xl font-semibold"
        />
        <CrSerialText
          join={meeting.nextTime}
          className="text-lg text-stone-500"
        />
      </div>
      <CrButton
        join={meeting.join}
        size="lg"
        className={`h-20 w-full max-w-xl text-xl ${teamsColor}`}
        startContent={<HugeiconsIcon icon={Video01Icon} size={30} />}
      >
        Jetzt beitreten
      </CrButton>
      <div className="flex gap-4">
        <Button
          size="lg"
          variant="flat"
          onPress={() => setDialOpen(true)}
          startContent={<HugeiconsIcon icon={CallIcon} size={22} />}
        >
          Video-Adresse anrufen
        </Button>
        <CrButton join={conferencing.backToTeams} size="lg" variant="flat">
          Zurück zu Teams
        </CrButton>
      </div>
      <DialAddressDialog isOpen={isDialOpen} onOpenChange={setDialOpen} />
    </CardBody>
  );
}

/** A round call control with its state below it */
function CallControl({
  join,
  isActive,
  icon,
  label,
  activeColor = "danger",
}: {
  join: DigitalJoin;
  isActive: boolean;
  icon: IconSvgElement;
  label: string;
  activeColor?: "danger" | "primary";
}) {
  return (
    <div className="flex flex-col items-center gap-3">
      <CrButton
        join={join}
        activeColor={activeColor}
        radius="full"
        isIconOnly
        aria-label={label}
        className="size-28"
      >
        <HugeiconsIcon icon={icon} size={48} />
      </CrButton>
      <span
        className={`text-base font-medium ${isActive ? "text-danger" : "text-stone-600"}`}
      >
        {label}
      </span>
    </div>
  );
}

/** During the meeting: status, duration and the controls that users need */
function MeetingInProgress() {
  const callSeconds = useAnalogJoin(conferencing.callDuration).value;
  const isMicrophoneMuted = useDigitalJoin(conferencing.privacyMute).value;
  const isCameraOff = useDigitalJoin(meeting.cameraOff).value;

  return (
    <CardBody className="items-center justify-center gap-10 p-8">
      <div className="flex flex-col items-center gap-1">
        <span className="flex items-center gap-2 text-success">
          <span className="size-3 animate-pulse rounded-full bg-success" />
          Im Meeting
        </span>
        <CrSerialText
          join={conferencing.callStatus}
          className="text-3xl font-semibold"
        />
        <span className="font-mono text-4xl tabular-nums text-stone-500">
          {formatDuration(callSeconds)}
        </span>
      </div>
      <div className="flex items-start gap-12">
        <CallControl
          join={conferencing.privacyMute}
          isActive={isMicrophoneMuted}
          icon={isMicrophoneMuted ? MicOff01Icon : Mic01Icon}
          label={isMicrophoneMuted ? "Mikrofone aus" : "Mikrofone an"}
        />
        <CallControl
          join={meeting.cameraOff}
          isActive={isCameraOff}
          icon={isCameraOff ? VideoOffIcon : Video01Icon}
          label={isCameraOff ? "Kamera aus" : "Kamera an"}
        />
        <div className="flex flex-col items-center gap-3">
          <CrButton
            join={conferencing.hangUp}
            color="danger"
            radius="full"
            isIconOnly
            aria-label="Auflegen"
            className="size-28"
          >
            <HugeiconsIcon icon={CallEnd01Icon} size={48} />
          </CrButton>
          <span className="text-base font-medium text-stone-600">
            Verlassen
          </span>
        </div>
      </div>
    </CardBody>
  );
}

/** Content into the call: one source at a time, only during a meeting */
function ShareContent() {
  const isInCall = useDigitalJoin(conferencing.inCall).value;
  const sharing = useDigitalJoinValues(meeting.shareSources);
  const sharedIndex = sharing.indexOf(true);

  return (
    <Card className="w-96">
      <CardHeader className="flex-col items-start px-6">
        <span className="text-lg font-semibold">Inhalt teilen</span>
        <span className="text-sm text-stone-500">
          {!isInCall
            ? "Verfügbar, sobald das Meeting läuft"
            : sharedIndex >= 0
              ? `Geteilt: ${shareSources[sharedIndex].label}`
              : "Nichts geteilt"}
        </span>
      </CardHeader>
      <CardBody className="gap-3 px-6 pb-6">
        {shareSources.map((source, index) => (
          <CrConfirmButton
            key={source.label}
            join={meeting.shareSources[index]}
            // Ask before new content goes to all participants. A switch back does not need a question.
            isConfirmNeeded={!sharing[index]}
            confirmTitle={`${source.label} teilen?`}
            confirmMessage="Das Bild ist dann für alle Teilnehmer im Meeting sichtbar, auch für externe Gäste."
            confirmLabel="Teilen"
            isDisabled={!isInCall}
            size="lg"
            className="h-16 justify-start text-lg"
            startContent={<HugeiconsIcon icon={source.icon} size={28} />}
          >
            {source.label}
          </CrConfirmButton>
        ))}
        <CrButton
          join={meeting.stopSharing}
          isDisabled={!isInCall || sharedIndex < 0}
          size="lg"
          variant="flat"
          color="danger"
          className="mt-auto h-14"
        >
          Teilen beenden
        </CrButton>
      </CardBody>
    </Card>
  );
}

/** Demo page 300: a Teams Room. Most DEKOM meeting rooms have one. */
export default function DemoConference() {
  const isInCall = useDigitalJoin(conferencing.inCall).value;

  return (
    <div className="flex h-full gap-6 p-6">
      <Card className="flex-1">
        {isInCall ? <MeetingInProgress /> : <MeetingLobby />}
      </Card>
      <ShareContent />
    </div>
  );
}
