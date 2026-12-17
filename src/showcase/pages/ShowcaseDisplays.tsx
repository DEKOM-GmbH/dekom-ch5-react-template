import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  SquareStopIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CircularProgress } from "@heroui/react";
import { CrButton, CrProgressBar, CrSelect } from "../../core/components";
import { useAnalogJoin, useDigitalJoin } from "../../core/joins";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { displays } = showcaseJoinMap;

const inputOptions = [
  { value: 1, label: "HDMI 1" },
  { value: 2, label: "HDMI 2" },
  { value: 3, label: "DisplayPort" },
  { value: 4, label: "HDBaseT" },
];

/** One display: on/off, warm-up ring and input */
function DisplayCard({ index }: { index: number }) {
  const isOn = useDigitalJoin(displays.isOn[index]).value;
  const warmup = useAnalogJoin(displays.warmup[index]).value / 65535;
  const isWarmingUp = warmup > 0 && warmup < 1;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-stone-200 p-4">
      <div className="flex items-center justify-between">
        <span className="font-semibold">Display {index + 1}</span>
        <CircularProgress
          aria-label="Aufwärmen"
          size="sm"
          value={isWarmingUp ? warmup * 100 : isOn ? 100 : 0}
          color={isWarmingUp ? "warning" : "success"}
          showValueLabel={isWarmingUp}
        />
      </div>
      <div className="flex gap-2">
        <CrButton
          join={displays.powerOn[index]}
          feedbackJoin={displays.isOn[index]}
          activeColor="success"
          className="flex-1"
        >
          Ein
        </CrButton>
        <CrButton join={displays.powerOff[index]} className="flex-1">
          Aus
        </CrButton>
      </div>
      <CrSelect
        join={displays.input[index]}
        options={inputOptions}
        label="Eingang"
        size="sm"
        enabledJoin={displays.isOn[index]}
      />
    </div>
  );
}

function MultiviewLayout({ index }: { index: number }) {
  const cells = [
    ["col-span-2 row-span-2"],
    ["row-span-2", "row-span-2"],
    [
      "col-span-2 row-span-2",
      "absolute right-1 bottom-1 size-1/3 border-2 border-white",
    ],
    ["", "", "", ""],
  ][index];
  return (
    <div className="relative grid size-full grid-cols-2 grid-rows-2 gap-1 p-1">
      {cells.map((cellClass, cellIndex) => (
        <span
          key={cellIndex}
          className={`rounded bg-current opacity-40 ${cellClass}`}
        />
      ))}
    </div>
  );
}

export default function ShowcaseDisplays() {
  return (
    <ShowcasePage
      title="Displays"
      intro="Power mit Aufwärmzeit, Eingangswahl, Lift und Multiview-Layouts."
    >
      <ShowcaseSection
        title="Power und Eingang"
        description="Eingangswahl erst, wenn das Display an ist (enabledJoin). Der Ring zeigt die Aufwärmzeit."
        joins={{
          Ein: displays.powerOn,
          Aus: displays.powerOff,
          "Ist an": displays.isOn,
          Aufwärmen: displays.warmup,
          Eingang: displays.input,
        }}
        code={`<CrSelect
  join={joinMap.display.input}
  options={[{ value: 1, label: "HDMI 1" }, { value: 2, label: "HDMI 2" }]}
  enabledJoin={joinMap.display.isOn}
/>`}
        className="col-span-2"
        bodyClassName="grid grid-cols-2"
      >
        <DisplayCard index={0} />
        <DisplayCard index={1} />
      </ShowcaseSection>

      <ShowcaseSection
        title="Displaylift"
        description="Momentary hoch/stopp/runter, Position als Balken."
        joins={{
          Hoch: displays.liftUp,
          Stopp: displays.liftStop,
          Runter: displays.liftDown,
          Position: displays.liftPosition,
        }}
        code={`<CrButton join={joinMap.lift.up} isIconOnly />
<CrProgressBar join={joinMap.lift.position} label="Position" />`}
      >
        <div className="flex gap-3">
          <CrButton
            join={displays.liftUp}
            size="lg"
            className="flex-1"
            startContent={
              <HugeiconsIcon
                icon={ArrowUp01Icon}
                size={24}
                className="shrink-0"
              />
            }
          >
            Hoch
          </CrButton>
          <CrButton
            join={displays.liftStop}
            size="lg"
            className="flex-1"
            startContent={
              <HugeiconsIcon
                icon={SquareStopIcon}
                size={24}
                className="shrink-0"
              />
            }
          >
            Stopp
          </CrButton>
          <CrButton
            join={displays.liftDown}
            size="lg"
            className="flex-1"
            startContent={
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                size={24}
                className="shrink-0"
              />
            }
          >
            Runter
          </CrButton>
        </div>
        <CrProgressBar join={displays.liftPosition} label="Ausgefahren" />
      </ShowcaseSection>

      <ShowcaseSection
        title="Multiview-Layout"
        description="Layouts als kleine Bilder statt Text: Vollbild, nebeneinander, Bild-in-Bild, Quad."
        joins={{ Layouts: displays.multiviewLayouts }}
        code={`<CrButton join={joinMap.multiview.layouts[0]} className="aspect-video">
  <MultiviewLayout index={0} />
</CrButton>`}
      >
        <div className="grid grid-cols-2 gap-4">
          {["Vollbild", "Nebeneinander", "Bild-in-Bild", "Quad"].map(
            (layoutName, index) => (
              <div
                key={layoutName}
                className="flex flex-col items-center gap-2"
              >
                <CrButton
                  join={displays.multiviewLayouts[index]}
                  activeColor="secondary"
                  aria-label={layoutName}
                  className="aspect-video h-auto w-full p-1"
                >
                  <MultiviewLayout index={index} />
                </CrButton>
                <span className="text-sm">{layoutName}</span>
              </div>
            ),
          )}
        </div>
      </ShowcaseSection>
    </ShowcasePage>
  );
}
