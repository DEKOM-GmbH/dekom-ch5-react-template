import { Alert, Card, CardBody, CardHeader } from "@heroui/react";
import { CrHoldToConfirmButton } from "../../core/components";
import { useDigitalJoin } from "../../core/joins";
import { showcaseJoinMap } from "../showcaseJoins";

const { room } = showcaseJoinMap;

/** Floor plan of the two rooms. The partition wall follows the feedback. */
function PartitionPlan() {
  const isCombined = useDigitalJoin(room.wallOpen).value;
  const roomClass = `flex flex-1 flex-col items-center justify-center gap-1 transition-colors duration-500 ${isCombined ? "bg-secondary/15" : "bg-stone-100"}`;

  return (
    <div className="relative flex h-40 overflow-hidden rounded-2xl border-2 border-stone-300">
      <div className={roomClass}>
        <span className="text-xl font-semibold">Besprechungsraum 4.12</span>
        <span className="text-sm text-stone-500">Dieses Panel</span>
      </div>
      <div
        className={`w-3 bg-stone-500 transition-transform duration-700 ${isCombined ? "-translate-y-full" : "translate-y-0"}`}
      />
      <div className={roomClass}>
        <span className="text-xl font-semibold">Besprechungsraum 4.14</span>
        <span className="text-sm text-stone-500">
          {isCombined ? "Wird von hier gesteuert" : "Eigenes Panel"}
        </span>
      </div>
    </div>
  );
}

/** Demo admin page 1100: combine or split two rooms (partition wall) */
export default function DemoAdminRoomSetup() {
  const isCombined = useDigitalJoin(room.wallOpen).value;

  return (
    <div className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Raumkonfiguration</h1>
      <Alert
        color="warning"
        title="Achtung"
        description="Beim Umschalten starten Medientechnik und Panels beider Räume neu. Zum Umschalten den Knopf gedrückt halten."
      />
      <Card>
        <CardHeader className="justify-between px-6">
          <span className="text-lg font-semibold">Trennwand</span>
          <span
            className={`font-medium ${isCombined ? "text-secondary" : "text-stone-500"}`}
          >
            {isCombined ? "Räume sind zusammengelegt" : "Räume sind getrennt"}
          </span>
        </CardHeader>
        <CardBody className="gap-4 px-6 pb-6">
          <PartitionPlan />
          <div className="grid grid-cols-2 gap-4">
            <CrHoldToConfirmButton
              join={room.combine}
              isDisabled={isCombined}
              size="lg"
              color="secondary"
              className="h-16 text-lg"
              holdingLabel="Halten zum Zusammenlegen…"
            >
              Räume zusammenlegen
            </CrHoldToConfirmButton>
            <CrHoldToConfirmButton
              join={room.split}
              isDisabled={!isCombined}
              size="lg"
              className="h-16 text-lg"
              holdingLabel="Halten zum Trennen…"
            >
              Räume trennen
            </CrHoldToConfirmButton>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
