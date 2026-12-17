import { Card, CardBody, CardHeader } from "@heroui/react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  BulbIcon,
  ComputerScreenShareIcon,
  Moon02Icon,
  SquareStopIcon,
  Video01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CrButton,
  CrRotaryKnob,
  CrSerialText,
  CrSlider,
} from "../../core/components";
import { useAnalogJoin } from "../../core/joins";
import { showcaseJoinMap } from "../showcaseJoins";

const { room } = showcaseJoinMap;
const lightScenes = [
  { label: "Hell", icon: BulbIcon },
  { label: "Präsentation", icon: ComputerScreenShareIcon },
  { label: "Video", icon: Video01Icon },
  { label: "Aus", icon: Moon02Icon },
];
/** The first two of the three dimmer circuits. The third circuit is in the gallery. */
const dimmerNames = ["Decke", "Tisch"];

/** Window with the blind at the reported position */
function BlindsPicture() {
  const position = useAnalogJoin(room.blindsPosition).value / 65535;

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-48 w-40 overflow-hidden rounded-md border-4 border-stone-400 bg-sky-200">
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-green-300" />
        <div
          className="absolute inset-x-0 top-0 bg-[repeating-linear-gradient(180deg,#d6d3d1_0px,#d6d3d1_8px,#a8a29e_8px,#a8a29e_10px)] transition-[height] duration-200"
          style={{ height: `${position * 100}%` }}
        />
      </div>
      <span className="text-3xl font-semibold tabular-nums">
        {Math.round(position * 100)}%
      </span>
    </div>
  );
}

/** Demo page 500: light, sun protection and climate of the room */
export default function DemoRoom() {
  return (
    <div className="grid h-full grid-cols-3 gap-6 p-6">
      <Card>
        <CardHeader className="px-6 text-lg font-semibold">Licht</CardHeader>
        <CardBody className="gap-4 px-6">
          <div className="grid grid-cols-2 gap-3">
            {lightScenes.map((scene, index) => (
              <CrButton
                key={scene.label}
                join={room.lightScenes[index]}
                activeColor="warning"
                size="lg"
                className="h-16 flex-col gap-0.5"
                startContent={<HugeiconsIcon icon={scene.icon} size={24} />}
              >
                {scene.label}
              </CrButton>
            ))}
          </div>
          {dimmerNames.map((dimmerName, index) => (
            <CrSlider
              key={dimmerName}
              join={room.dimmers[index]}
              label={dimmerName}
              color="warning"
              showTooltip={false}
            />
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="px-6 text-lg font-semibold">
          Sonnenschutz
        </CardHeader>
        <CardBody className="items-center justify-center gap-8 px-6">
          <BlindsPicture />
          <div className="flex w-full gap-3">
            <CrButton
              join={room.blindsUp}
              size="lg"
              className="h-16 min-w-0 flex-1"
              aria-label="Hoch"
            >
              <HugeiconsIcon icon={ArrowUp01Icon} size={32} />
            </CrButton>
            <CrButton
              join={room.blindsStop}
              size="lg"
              className="h-16 min-w-0 flex-1"
              aria-label="Stopp"
            >
              <HugeiconsIcon icon={SquareStopIcon} size={32} />
            </CrButton>
            <CrButton
              join={room.blindsDown}
              size="lg"
              className="h-16 min-w-0 flex-1"
              aria-label="Runter"
            >
              <HugeiconsIcon icon={ArrowDown01Icon} size={32} />
            </CrButton>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="px-6 text-lg font-semibold">Klima</CardHeader>
        <CardBody className="items-center justify-center gap-6 px-6">
          <CrRotaryKnob
            join={room.setpoint}
            minimum={170}
            maximum={270}
            step={5}
            size={220}
            label="Wunschtemperatur"
            formatValue={(value) =>
              `${(value / 10).toFixed(1).replace(".", ",")} °C`
            }
          />
          <div className="flex items-baseline gap-2">
            <span className="text-stone-500">Aktuell im Raum</span>
            <CrSerialText
              join={room.currentTemperature}
              fallback="–"
              className="text-2xl font-semibold tabular-nums"
            />
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
