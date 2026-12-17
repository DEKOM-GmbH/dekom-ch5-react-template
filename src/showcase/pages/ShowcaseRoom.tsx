import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  SquareStopIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CrButton,
  CrRotaryKnob,
  CrSerialText,
  CrSlider,
} from "../../core/components";
import {
  sendJoin,
  useAnalogJoin,
  useDigitalJoin,
  useDigitalJoinValues,
} from "../../core/joins";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { room } = showcaseJoinMap;

// Floor plan in SVG units. All shapes are possible, for example a copy of the plan from the PDF of the architect.
const zones = [
  {
    name: "Bühne",
    path: "M 20 20 H 220 V 120 H 20 Z",
    labelX: 120,
    labelY: 75,
  },
  {
    name: "Publikum",
    path: "M 20 130 H 380 V 280 H 20 Z",
    labelX: 200,
    labelY: 210,
  },
  {
    name: "Regie",
    path: "M 230 20 H 380 V 120 H 230 Z",
    labelX: 305,
    labelY: 75,
  },
];

function FloorPlan() {
  const activeZones = useDigitalJoinValues(room.zones);

  return (
    <svg viewBox="0 0 400 300" className="w-full">
      <rect
        x={10}
        y={10}
        width={380}
        height={280}
        rx={8}
        className="fill-stone-100 stroke-stone-300"
        strokeWidth={2}
      />
      {zones.map((zone, index) => (
        <g
          key={zone.name}
          role="button"
          aria-label={zone.name}
          aria-pressed={activeZones[index]}
          className="cursor-pointer"
          onClick={() => sendJoin.pulse(room.zones[index])}
        >
          <path
            d={zone.path}
            className={`stroke-white transition-colors duration-200 ${activeZones[index] ? "fill-primary" : "fill-stone-300 hover:fill-stone-400"}`}
            strokeWidth={4}
          />
          <text
            x={zone.labelX}
            y={zone.labelY}
            textAnchor="middle"
            className={`pointer-events-none text-[16px] font-semibold ${activeZones[index] ? "fill-white" : "fill-stone-700"}`}
          >
            {zone.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function RoomCombineDiagram() {
  const isWallOpen = useDigitalJoin(room.wallOpen).value;

  return (
    <div className="flex flex-col gap-4">
      <div className="relative flex h-40 overflow-hidden rounded-xl border-2 border-stone-300">
        <div
          className={`flex flex-1 items-center justify-center text-lg font-semibold transition-colors duration-500 ${isWallOpen ? "bg-secondary/20" : "bg-stone-100"}`}
        >
          Raum A
        </div>
        <div
          className={`w-3 bg-stone-500 transition-transform duration-700 ${isWallOpen ? "-translate-y-full" : "translate-y-0"}`}
        />
        <div
          className={`flex flex-1 items-center justify-center text-lg font-semibold transition-colors duration-500 ${isWallOpen ? "bg-secondary/20" : "bg-stone-100"}`}
        >
          Raum B
        </div>
        {isWallOpen && (
          <span className="absolute inset-x-0 bottom-2 text-center text-sm font-medium text-secondary">
            Kombiniert: ein Raum, eine Steuerung
          </span>
        )}
      </div>
      <div className="flex gap-3">
        <CrButton
          join={room.combine}
          feedbackJoin={room.wallOpen}
          activeColor="secondary"
          className="flex-1"
        >
          Kombinieren
        </CrButton>
        <CrButton join={room.split} className="flex-1">
          Trennen
        </CrButton>
      </div>
    </div>
  );
}

function BlindsControl() {
  const position = useAnalogJoin(room.blindsPosition).value / 65535;

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-44 w-36 overflow-hidden rounded-md border-4 border-stone-400 bg-sky-200">
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-green-300" />
        <div
          className="absolute inset-x-0 top-0 bg-[repeating-linear-gradient(180deg,#d6d3d1_0px,#d6d3d1_8px,#a8a29e_8px,#a8a29e_10px)] transition-[height] duration-200"
          style={{ height: `${position * 100}%` }}
        />
      </div>
      <div className="flex flex-col gap-2">
        <CrButton join={room.blindsUp} isIconOnly size="lg" aria-label="Hoch">
          <HugeiconsIcon icon={ArrowUp01Icon} size={28} />
        </CrButton>
        <CrButton
          join={room.blindsStop}
          isIconOnly
          size="lg"
          aria-label="Stopp"
        >
          <HugeiconsIcon icon={SquareStopIcon} size={28} />
        </CrButton>
        <CrButton
          join={room.blindsDown}
          isIconOnly
          size="lg"
          aria-label="Runter"
        >
          <HugeiconsIcon icon={ArrowDown01Icon} size={28} />
        </CrButton>
      </div>
      <span className="text-3xl font-semibold tabular-nums">
        {Math.round(position * 100)}%
      </span>
    </div>
  );
}

export default function ShowcaseRoom() {
  return (
    <ShowcasePage
      title="Raum"
      intro="Grundriss, Raumkombination, Licht, Jalousien und Klima. Alles ist normales SVG und HeroUI, gesteuert über Joins."
    >
      <ShowcaseSection
        title="Interaktiver Grundriss"
        description="Zonen antippen: Licht oder Beschallung pro Bereich. Jede Form aus einem Architekten-Plan passt."
        joins={{ Zonen: room.zones }}
        code={`<path
  d={zone.path}
  onClick={() => sendJoin.pulse(joinMap.room.zones[index])}
  className={isActive ? "fill-primary" : "fill-stone-300"}
/>`}
      >
        <FloorPlan />
      </ShowcaseSection>

      <ShowcaseSection
        title="Raumkombination"
        description="Trennwand fährt auf, beide Räume werden eins. Die Animation folgt dem Feedback, nicht dem Tippen."
        joins={{
          Kombinieren: room.combine,
          Trennen: room.split,
          "Wand offen": room.wallOpen,
        }}
        code={`<CrButton join={joinMap.room.combine} feedbackJoin={joinMap.room.wallOpen}>
  Kombinieren
</CrButton>`}
      >
        <RoomCombineDiagram />
      </ShowcaseSection>

      <ShowcaseSection
        title="Licht"
        description="Szenen (verriegelt) und Dimmer pro Kreis."
        joins={{ Szenen: room.lightScenes, Dimmer: room.dimmers }}
        code={`<CrButton join={joinMap.light.scenes[0]}>Präsentation</CrButton>
<CrSlider join={joinMap.light.dimmers[0]} label="Bühne" />`}
      >
        <div className="grid grid-cols-4 gap-2">
          {["Hell", "Präsentation", "Video", "Aus"].map((sceneName, index) => (
            <CrButton
              key={sceneName}
              join={room.lightScenes[index]}
              activeColor="warning"
              className="h-14"
            >
              {sceneName}
            </CrButton>
          ))}
        </div>
        {["Bühne", "Publikum", "Wand"].map((circuitName, index) => (
          <CrSlider
            key={circuitName}
            join={room.dimmers[index]}
            label={circuitName}
            color="warning"
            showTooltip={false}
          />
        ))}
      </ShowcaseSection>

      <ShowcaseSection
        title="Jalousie"
        description="Hoch, Stopp, Runter als Momentary; die Position kommt als Analog zurück."
        joins={{
          Hoch: room.blindsUp,
          Stopp: room.blindsStop,
          Runter: room.blindsDown,
          Position: room.blindsPosition,
        }}
        code={`const position = useAnalogJoin(joinMap.blinds.position).value / 65535;
<div style={{ height: \`\${position * 100}%\` }} />`}
      >
        <BlindsControl />
      </ShowcaseSection>

      <ShowcaseSection
        title="Klima"
        description="Sollwert in Zehntel-Grad (215 = 21,5 °C), Ist-Wert als Text vom Prozessor."
        joins={{
          Sollwert: room.setpoint,
          "Ist-Temperatur": room.currentTemperature,
        }}
        code={`<CrRotaryKnob
  join={joinMap.climate.setpoint}
  minimum={170}
  maximum={270}
  step={5}
  formatValue={(value) => \`\${(value / 10).toFixed(1)} °C\`}
/>`}
        bodyClassName="flex-row items-center justify-around"
      >
        <CrRotaryKnob
          join={room.setpoint}
          minimum={170}
          maximum={270}
          step={5}
          size={180}
          label="Sollwert"
          formatValue={(value) =>
            `${(value / 10).toFixed(1).replace(".", ",")} °C`
          }
        />
        <div className="flex flex-col items-center">
          <span className="text-sm text-stone-500">Aktuell</span>
          <CrSerialText
            join={room.currentTemperature}
            fallback="–"
            className="text-4xl font-semibold tabular-nums"
          />
        </div>
      </ShowcaseSection>
    </ShowcasePage>
  );
}
