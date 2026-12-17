import { Card, CardBody } from "@heroui/react";
import {
  FireIcon,
  Link01Icon,
  Notification01Icon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { CrButton } from "../../core/components";
import type { DigitalJoin } from "../../core/joins";
import { showcaseJoinMap } from "../showcaseJoins";

const { overlays } = showcaseJoinMap;

const events: {
  join: DigitalJoin;
  icon: IconSvgElement;
  title: string;
  description: string;
}[] = [
  {
    join: overlays.triggerFireAlarm,
    icon: FireIcon,
    title: "Brandmeldeanlage",
    description: "Sperrt die Steuerung, bis der Prozessor den Alarm aufhebt.",
  },
  {
    join: overlays.simulateProcessorRestart,
    icon: RefreshIcon,
    title: "Prozessor-Neustart",
    description:
      "Programm fällt 3 Sekunden weg; das Panel wartet mit einer Meldung.",
  },
  {
    join: overlays.triggerRoomCombined,
    icon: Link01Icon,
    title: "Raum wird von nebenan gesteuert",
    description: "Das zweite Panel sperrt sich und verweist auf das führende.",
  },
  {
    join: overlays.triggerMessage,
    icon: Notification01Icon,
    title: "Meldung vom Prozessor",
    description:
      "Kurzer Hinweis als Toast, z. B. ein Gerät meldet einen Fehler.",
  },
];

/** Demo admin page 1500: starts events that the processor usually starts by itself */
export default function DemoAdminSimulation() {
  return (
    <div className="flex flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Ereignisse simulieren</h1>
        <p className="text-stone-500">
          Nur in der Vorlage: so reagiert das Panel auf Ereignisse, die
          eigentlich vom Prozessor kommen.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {events.map((event) => (
          <Card key={event.title}>
            <CardBody className="flex-row items-center gap-5 px-6 py-4">
              <HugeiconsIcon
                icon={event.icon}
                size={36}
                className="shrink-0 text-stone-500"
              />
              <div className="flex flex-1 flex-col gap-1">
                <span className="text-lg font-semibold">{event.title}</span>
                <span className="text-sm text-stone-500">
                  {event.description}
                </span>
              </div>
              <CrButton join={event.join} size="lg" className="shrink-0">
                Auslösen
              </CrButton>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
