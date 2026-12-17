import { Card, CardBody, CardHeader } from "@heroui/react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  SquareStopIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CrButton, CrProgressBar, CrSelect } from "../../core/components";
import { useAnalogJoin, useDigitalJoin } from "../../core/joins";
import { showcaseJoinMap } from "../showcaseJoins";

const { displays } = showcaseJoinMap;
const displayNames = ["Projektor", "Display Wand"];
const inputOptions = [
  { value: 1, label: "HDMI 1" },
  { value: 2, label: "HDMI 2" },
  { value: 3, label: "HDBaseT" },
];

/** Power with warm-up. The input select is available only while the device is on. */
function DisplayCard({ index }: { index: number }) {
  const isOn = useDigitalJoin(displays.isOn[index]).value;
  const warmup = useAnalogJoin(displays.warmup[index]).value;
  const isWarmingUp = isOn && warmup < 65535;

  return (
    <Card>
      <CardHeader className="justify-between px-6">
        <span className="text-lg font-semibold">{displayNames[index]}</span>
        <span
          className={`flex items-center gap-2 text-sm font-medium ${isOn ? "text-success" : "text-stone-500"}`}
        >
          <span
            className={`size-2.5 rounded-full ${isOn ? "bg-success" : "bg-stone-400"}`}
          />
          {isWarmingUp ? "Startet…" : isOn ? "An" : "Aus"}
        </span>
      </CardHeader>
      <CardBody className="gap-4 px-6 pb-6">
        <div className="grid grid-cols-2 gap-3">
          <CrButton
            join={displays.powerOn[index]}
            feedbackJoin={displays.isOn[index]}
            activeColor="success"
            size="lg"
            className="h-14"
          >
            Ein
          </CrButton>
          <CrButton join={displays.powerOff[index]} size="lg" className="h-14">
            Aus
          </CrButton>
        </div>
        <CrProgressBar
          join={displays.warmup[index]}
          label="Aufwärmen"
          size="sm"
          className={isWarmingUp ? "" : "invisible"}
        />
        <CrSelect
          join={displays.input[index]}
          options={inputOptions}
          label="Eingang"
          enabledJoin={displays.isOn[index]}
        />
      </CardBody>
    </Card>
  );
}

/** Projector lift: it moves while you hold the button. The position comes back as an analog value. */
function LiftCard() {
  const position = useAnalogJoin(displays.liftPosition).value / 65535;

  return (
    <Card>
      <CardHeader className="px-6 text-lg font-semibold">
        Projektorlift
      </CardHeader>
      <CardBody className="flex-row items-center gap-6 px-6 pb-6">
        <div className="relative h-40 w-24 overflow-hidden rounded-lg border-2 border-stone-300 bg-stone-100">
          <div className="absolute inset-x-0 top-0 h-2 bg-stone-500" />
          <div
            className="absolute left-1/2 w-1 -translate-x-1/2 bg-stone-400 transition-[height] duration-200"
            style={{ top: 8, height: `${position * 100}px` }}
          />
          <div
            className="absolute left-1/2 h-6 w-16 -translate-x-1/2 rounded bg-stone-700 transition-[top] duration-200"
            style={{ top: `${8 + position * 100}px` }}
          />
        </div>
        <div className="flex flex-col gap-2">
          <CrButton
            join={displays.liftUp}
            isIconOnly
            size="lg"
            aria-label="Hoch"
          >
            <HugeiconsIcon icon={ArrowUp01Icon} size={28} />
          </CrButton>
          <CrButton
            join={displays.liftStop}
            isIconOnly
            size="lg"
            aria-label="Stopp"
          >
            <HugeiconsIcon icon={SquareStopIcon} size={28} />
          </CrButton>
          <CrButton
            join={displays.liftDown}
            isIconOnly
            size="lg"
            aria-label="Runter"
          >
            <HugeiconsIcon icon={ArrowDown01Icon} size={28} />
          </CrButton>
        </div>
        <span className="text-2xl font-semibold tabular-nums">
          {position < 0.02
            ? "Oben"
            : position > 0.98
              ? "Unten"
              : `${Math.round(position * 100)}%`}
        </span>
      </CardBody>
    </Card>
  );
}

/** Demo admin page 1200: the controls for the technician, not for the meeting guest */
export default function DemoAdminMedia() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Medientechnik</h1>
      <div className="grid grid-cols-3 gap-6">
        <DisplayCard index={0} />
        <DisplayCard index={1} />
        <LiftCard />
      </div>
    </div>
  );
}
