import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
} from "@heroui/react";
import { KeyboardIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import {
  CrSelect,
  CrSerialText,
  OnScreenKeyboard,
} from "../../core/components";
import { sendJoin, useDigitalJoin, useSerialJoin } from "../../core/joins";
import { AdminPinDialog } from "../../core/overlays";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { inputs } = showcaseJoinMap;

/** Edit a serial join with the touch keyboard. The panel sends it only on OK. */
function RoomNameEditor() {
  const roomName = useSerialJoin(inputs.roomName);
  const [isOpen, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const open = () => {
    setDraft(roomName.value);
    setOpen(true);
  };

  const typeKey = (key: string) => {
    if (key === "Backspace") setDraft(draft.slice(0, -1));
    else if (key === "Enter") {
      roomName.set(draft);
      setOpen(false);
    } else setDraft(draft + key);
  };

  return (
    <>
      <Button
        size="lg"
        variant="bordered"
        className="h-16 justify-between"
        endContent={<HugeiconsIcon icon={KeyboardIcon} size={24} />}
        onPress={open}
      >
        <CrSerialText join={inputs.roomName} fallback="Raumname eingeben" />
      </Button>
      <Modal
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="4xl"
        placement="bottom"
      >
        <ModalContent>
          <ModalHeader>Raumname</ModalHeader>
          <ModalBody className="pb-6">
            <Input
              value={draft}
              readOnly
              size="lg"
              aria-label="Raumname"
              classNames={{ input: "text-xl" }}
            />
            <OnScreenKeyboard onKey={typeKey} />
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}

export default function ShowcaseInputs() {
  const [isPinOpen, setPinOpen] = useState(false);
  const isPinAccepted = useDigitalJoin(inputs.pinAccepted).value;
  const signage = useSerialJoin(inputs.signage);

  return (
    <ShowcasePage
      title="Eingaben"
      intro="PIN-Abfrage, Bildschirmtastatur, Auswahllisten und Textfelder, alle an Joins gebunden."
    >
      <ShowcaseSection
        title="PIN-Abfrage"
        description="Derselbe Dialog wie für die Admin-Seite. Der Prozessor schickt hier die PIN 2468; ohne sie gilt die PIN aus config.ts. Nach 15 s ohne Eingabe schließt er sich."
        joins={{
          "PIN vom Prozessor": inputs.processorPin,
          "PIN richtig": inputs.pinAccepted,
        }}
        code={`<AdminPinDialog
  isOpen={isOpen}
  onOpenChange={setOpen}
  fallbackPin={projectConfig.admin.pin}
  processorPinJoin={joinMap.admin.processorPin}
  timeoutSeconds={projectConfig.admin.pinDialogTimeoutSeconds}
  enterAdminJoin={joinMap.admin.enter}
/>`}
      >
        <Button size="lg" className="h-16" onPress={() => setPinOpen(true)}>
          Geschützten Bereich öffnen
        </Button>
        <p className="text-sm text-stone-500">
          {isPinAccepted ? "Zugang gewährt." : "Noch gesperrt."}
        </p>
        <AdminPinDialog
          isOpen={isPinOpen}
          onOpenChange={setPinOpen}
          fallbackPin="1111"
          processorPinJoin={inputs.processorPin}
          timeoutSeconds={15}
          enterAdminJoin={inputs.pinAccepted}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Bildschirmtastatur"
        description="Deutsches QWERTZ-Layout. Der Text wird erst mit OK als Serial gesendet."
        joins={{ Raumname: inputs.roomName }}
        code={`<OnScreenKeyboard onKey={(key) => {
  if (key === "Enter") roomName.set(draft);
  else if (key === "Backspace") setDraft(draft.slice(0, -1));
  else setDraft(draft + key);
}} />`}
      >
        <RoomNameEditor />
      </ShowcaseSection>

      <ShowcaseSection
        title="Auswahlliste"
        description="Ein Analog-Join, ein Wert pro Eintrag. Das Feedback bestimmt, was ausgewählt angezeigt wird."
        joins={{ Sprache: inputs.language }}
        code={`<CrSelect
  join={joinMap.system.language}
  label="Sprache"
  options={[{ value: 1, label: "Deutsch" }, { value: 2, label: "English" }]}
/>`}
      >
        <CrSelect
          join={inputs.language}
          label="Sprache der Beschilderung"
          options={[
            { value: 1, label: "Deutsch" },
            { value: 2, label: "English" },
            { value: 3, label: "Français" },
          ]}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Textfeld"
        description="Für XPanel mit echter Tastatur: sendet beim Verlassen oder mit Enter."
        joins={{ Text: inputs.signage }}
        code={`const signage = useSerialJoin(joinMap.signage.text);
<Input defaultValue={signage.value} onBlur={(event) => signage.set(event.target.value)} />`}
      >
        <Input
          key={signage.value}
          defaultValue={signage.value}
          size="lg"
          label="Text auf dem Türschild"
          onBlur={(event) => signage.set(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              sendJoin.set(inputs.signage, event.currentTarget.value);
            }
          }}
        />
      </ShowcaseSection>
    </ShowcasePage>
  );
}
