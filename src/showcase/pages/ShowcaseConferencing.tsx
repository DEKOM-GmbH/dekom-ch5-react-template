import { Button } from "@heroui/react";
import {
  CallEnd01Icon,
  CallIcon,
  Delete02Icon,
  Mic01Icon,
  MicOff01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { CrButton, CrSerialText } from "../../core/components";
import { sendJoin, useAnalogJoin, useDigitalJoin } from "../../core/joins";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { conferencing } = showcaseJoinMap;
const dialKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

/** The user types the number on the panel. Only "Anrufen" sends it (serial) and pulses dial. */
function DialPad() {
  const [number, setNumber] = useState("");
  const isInCall = useDigitalJoin(conferencing.inCall).value;

  const dial = () => {
    sendJoin.set(conferencing.dialString, number);
    sendJoin.pulse(conferencing.dial);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-14 items-center justify-between rounded-xl bg-default-100 px-4">
        <span className="font-mono text-2xl tracking-wider">
          {number || <span className="text-stone-400">Nummer</span>}
        </span>
        {number && (
          <Button
            isIconOnly
            variant="light"
            aria-label="Löschen"
            onPress={() => setNumber(number.slice(0, -1))}
          >
            <HugeiconsIcon icon={Delete02Icon} size={24} />
          </Button>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {dialKeys.map((key) => (
          <Button
            key={key}
            size="lg"
            className="h-14 text-2xl"
            onPress={() => setNumber(number + key)}
          >
            {key}
          </Button>
        ))}
      </div>
      {isInCall ? (
        <CrButton
          join={conferencing.hangUp}
          color="danger"
          size="lg"
          startContent={<HugeiconsIcon icon={CallEnd01Icon} size={24} />}
        >
          Auflegen
        </CrButton>
      ) : (
        <Button
          color="success"
          size="lg"
          isDisabled={!number}
          onPress={dial}
          startContent={<HugeiconsIcon icon={CallIcon} size={24} />}
          className="text-white"
        >
          Anrufen
        </Button>
      )}
    </div>
  );
}

function PrivacyMute() {
  const isMuted = useDigitalJoin(conferencing.privacyMute).value;
  return (
    <CrButton
      join={conferencing.privacyMute}
      activeColor="danger"
      radius="full"
      aria-label="Privatsphäre"
      className={`size-40 flex-col gap-2 ${isMuted ? "animate-pulse" : ""}`}
    >
      <HugeiconsIcon icon={isMuted ? MicOff01Icon : Mic01Icon} size={56} />
      <span className="text-sm font-semibold">
        {isMuted ? "Raum stumm" : "Raum hörbar"}
      </span>
    </CrButton>
  );
}

const formatDuration = (totalSeconds: number) =>
  `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;

export default function ShowcaseConferencing() {
  const isInCall = useDigitalJoin(conferencing.inCall).value;
  const callSeconds = useAnalogJoin(conferencing.callDuration).value;

  return (
    <ShowcasePage
      title="Konferenz"
      intro="Wählen, Gesprächsstatus, Privatsphäre und der Weg zurück zum Teams-Raum."
    >
      <ShowcaseSection
        title="Wähltastatur"
        description="Die Nummer bleibt im Panel, bis „Anrufen“ sie als Serial sendet und den Wählen-Join pulst."
        joins={{
          Nummer: conferencing.dialString,
          Wählen: conferencing.dial,
          Auflegen: conferencing.hangUp,
          "Im Gespräch": conferencing.inCall,
        }}
        code={`sendJoin.set(joinMap.codec.dialString, number);
sendJoin.pulse(joinMap.codec.dial);`}
      >
        <DialPad />
      </ShowcaseSection>

      <div className="flex flex-col gap-6">
        <ShowcaseSection
          title="Gesprächsstatus"
          description="Status als Text, Dauer in Sekunden (Analog); das Panel formatiert mm:ss."
          joins={{
            Status: conferencing.callStatus,
            Dauer: conferencing.callDuration,
          }}
          code={`<CrSerialText join={joinMap.codec.callStatus} />
{formatDuration(useAnalogJoin(joinMap.codec.callSeconds).value)}`}
        >
          <div
            className={`flex items-center justify-between rounded-xl p-4 ${isInCall ? "bg-success/15" : "bg-default-100"}`}
          >
            <CrSerialText
              join={conferencing.callStatus}
              fallback="Bereit"
              className="text-lg font-semibold"
            />
            <span className="font-mono text-2xl tabular-nums">
              {isInCall ? formatDuration(callSeconds) : ""}
            </span>
          </div>
        </ShowcaseSection>

        <ShowcaseSection
          title="Privatsphäre"
          description="Ein großer Knopf für alle Mikrofone; pulsiert, solange der Raum stumm ist."
          joins={{ Privatsphäre: conferencing.privacyMute }}
          code={`<CrButton join={joinMap.codec.privacyMute} activeColor="danger" radius="full" />`}
          bodyClassName="items-center"
        >
          <PrivacyMute />
        </ShowcaseSection>

        <ShowcaseSection
          title="Zurück zu Teams"
          description="Bringt den Teams-Raum wieder in den Vordergrund (MTR-Räume)."
          joins={{ Pulse: conferencing.backToTeams }}
          code={`<CrButton join={joinMap.teams.backToTeams}>Zurück zu Teams</CrButton>`}
        >
          <CrButton
            join={conferencing.backToTeams}
            size="lg"
            className="h-16 bg-[#5b5fc7] text-white"
          >
            Zurück zu Microsoft Teams
          </CrButton>
        </ShowcaseSection>
      </div>
    </ShowcasePage>
  );
}
