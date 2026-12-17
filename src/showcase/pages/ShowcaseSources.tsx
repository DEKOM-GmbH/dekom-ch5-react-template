import { Chip } from "@heroui/react";
import {
  CameraVideoIcon,
  ComputerIcon,
  HdmiPortIcon,
  LaptopIcon,
  Share08Icon,
  Tv01Icon,
  WirelessIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CrButton, CrSerialText } from "../../core/components";
import { useDigitalJoin, useDigitalJoinValues } from "../../core/joins";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { sources } = showcaseJoinMap;
const sourceIcons = [
  LaptopIcon,
  HdmiPortIcon,
  WirelessIcon,
  ComputerIcon,
  CameraVideoIcon,
  Tv01Icon,
];

/** Large tile: icon, name from a serial join, and "kein Signal" when the input has no signal */
function SourceTile({ index }: { index: number }) {
  const isSelected = useDigitalJoin(sources.select[index]).value;
  const hasSignal = useDigitalJoin(sources.hasSignal[index]).value;

  return (
    <CrButton
      join={sources.select[index]}
      variant={isSelected ? "solid" : "flat"}
      className="relative h-36 flex-col gap-2"
    >
      <HugeiconsIcon icon={sourceIcons[index]} size={44} />
      <CrSerialText join={sources.names[index]} className="text-base" />
      {!hasSignal && (
        <Chip
          size="sm"
          color="warning"
          variant="solid"
          className="absolute right-2 top-2"
        >
          kein Signal
        </Chip>
      )}
    </CrButton>
  );
}

function StepNumber({ number, isDone }: { number: number; isDone: boolean }) {
  return (
    <span
      className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${isDone ? "bg-primary text-white" : "bg-default-200"}`}
    >
      {number}
    </span>
  );
}

const anyHigh = (values: boolean[]) => values.some(Boolean);

export default function ShowcaseSources() {
  const selectedSources = useDigitalJoinValues(sources.select);
  const selectedDisplays = useDigitalJoinValues(sources.displays);
  const isReadyToShare = anyHigh(selectedSources) && anyHigh(selectedDisplays);

  return (
    <ShowcasePage
      title="Quellen"
      intro="Quellen-Kacheln mit Namen vom Prozessor, Signal-Status und ein geführter Teilen-Ablauf."
    >
      <ShowcaseSection
        title="Quellen-Kacheln"
        description="Name per Serial, aktive Quelle hervorgehoben, Hinweis wenn am Eingang kein Signal anliegt."
        className="col-span-2"
        joins={{
          Auswahl: sources.select,
          Namen: sources.names,
          "Signal vorhanden": sources.hasSignal,
        }}
        code={`<CrButton join={joinMap.sources.select[index]} className="h-36 flex-col">
  <HugeiconsIcon icon={LaptopIcon} size={44} />
  <CrSerialText join={joinMap.sources.names[index]} />
  {!hasSignal && <Chip color="warning">kein Signal</Chip>}
</CrButton>`}
      >
        <div className="grid grid-cols-6 gap-3">
          {sources.select.map((join, index) => (
            <SourceTile key={join.name} index={index} />
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Teilen in drei Schritten"
        description="Quelle wählen, Displays wählen, teilen. Der Teilen-Button wird erst aktiv, wenn beides gewählt ist."
        className="col-span-2"
        joins={{
          Displays: sources.displays,
          Teilen: sources.share,
          Status: sources.shareStatus,
        }}
        code={`<CrButton join={joinMap.share.start} isDisabled={!isReadyToShare}>
  Jetzt teilen
</CrButton>
<CrSerialText join={joinMap.share.status} />`}
      >
        <div className="grid grid-cols-[1fr_1fr_auto] items-start gap-8">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <StepNumber number={1} isDone={anyHigh(selectedSources)} />
              <span className="font-medium">Quelle oben wählen</span>
            </div>
            <p className="pl-11 text-sm text-stone-500">
              {anyHigh(selectedSources)
                ? "Quelle gewählt."
                : "Tippen Sie auf eine Kachel."}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <StepNumber number={2} isDone={anyHigh(selectedDisplays)} />
              <span className="font-medium">Displays wählen</span>
            </div>
            <div className="flex gap-2 pl-11">
              {sources.displays.map((join, index) => (
                <CrButton
                  key={join.name}
                  join={join}
                  variant="bordered"
                  activeColor="secondary"
                  startContent={<HugeiconsIcon icon={Tv01Icon} size={20} />}
                >
                  {["Links", "Mitte", "Rechts"][index]}
                </CrButton>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-3">
              <StepNumber number={3} isDone={false} />
              <span className="font-medium">Teilen</span>
            </div>
            <CrButton
              join={sources.share}
              color="primary"
              size="lg"
              isDisabled={!isReadyToShare}
              startContent={<HugeiconsIcon icon={Share08Icon} size={24} />}
            >
              Jetzt teilen
            </CrButton>
            <CrSerialText
              join={sources.shareStatus}
              className="text-sm text-stone-500"
            />
          </div>
        </div>
      </ShowcaseSection>
    </ShowcasePage>
  );
}
