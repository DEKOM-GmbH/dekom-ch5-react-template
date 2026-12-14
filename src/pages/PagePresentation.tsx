import { Card, CardBody, CardHeader, Chip } from "@heroui/react";
import {
  CastIcon,
  ComputerIcon,
  LaptopIcon,
  Tv01Icon,
  TvSmartIcon,
  VideoOffIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  CrButton,
  CrProgressBar,
  CrSerialText,
  CrToggle,
} from "../core/components";
import { useAnalogJoin, useDigitalJoin, useSerialJoin } from "../core/joins";
import type { DigitalJoin, SerialJoin } from "../core/joins";
import { joinMap } from "../joins";
import { strings } from "../strings";

const { presentation } = joinMap;

/** Icons in the order of presentation.sources; the names come from the processor */
const sourceIcons: IconSvgElement[] = [
  LaptopIcon,
  CastIcon,
  ComputerIcon,
  TvSmartIcon,
];

interface SourceTileProps {
  join: DigitalJoin;
  nameJoin: SerialJoin;
  hasSignalJoin: DigitalJoin;
  icon: IconSvgElement;
}

/** Big source button with its name from the processor and a signal indicator */
function SourceTile({ join, nameJoin, hasSignalJoin, icon }: SourceTileProps) {
  const name = useSerialJoin(nameJoin).value;
  const hasSignal = useDigitalJoin(hasSignalJoin).value;

  return (
    <CrButton
      join={join}
      size="lg"
      className="h-40 flex-col gap-3 text-lg"
      startContent={<HugeiconsIcon icon={icon} size={48} />}
    >
      {name || "–"}
      <span className="flex items-center gap-2 text-sm font-normal opacity-80">
        <span
          className={`size-2.5 rounded-full ${hasSignal ? "bg-success" : "bg-stone-400"}`}
        />
        {hasSignal
          ? strings.presentationPage.signal
          : strings.presentationPage.noSignal}
      </span>
    </CrButton>
  );
}

/** Page 100: choose what the room display shows */
export default function PagePresentation() {
  const isDisplayOn = useDigitalJoin(presentation.displayOn).value;
  const warmup = useAnalogJoin(presentation.displayWarmup).value;
  const isWarmingUp = isDisplayOn && warmup > 0 && warmup < 65535;

  return (
    <div className="flex h-full flex-col gap-6 p-6">
      <Card>
        <CardBody className="flex-row items-center gap-6 px-6">
          <HugeiconsIcon icon={Tv01Icon} size={40} className="text-stone-500" />
          <div className="flex flex-1 flex-col">
            <span className="text-sm text-stone-500">
              {strings.presentationPage.onDisplay}
            </span>
            <CrSerialText
              join={presentation.activeSourceName}
              fallback="–"
              className="text-2xl font-semibold"
            />
          </div>
          {isWarmingUp && (
            <CrProgressBar
              join={presentation.displayWarmup}
              label={strings.presentationPage.warmingUp}
              className="w-56"
            />
          )}
          <CrToggle
            onJoin={presentation.displayOn}
            offJoin={presentation.displayOff}
            size="lg"
          >
            {strings.presentationPage.display}
          </CrToggle>
        </CardBody>
      </Card>

      <Card className="flex-1">
        <CardHeader className="justify-between px-6 text-lg font-semibold">
          {strings.presentationPage.chooseSource}
          {!isDisplayOn && (
            <Chip variant="flat">{strings.presentationPage.displayOff}</Chip>
          )}
        </CardHeader>
        <CardBody className="grid grid-cols-5 content-center gap-4 px-6">
          {presentation.sources.map((sourceJoin, index) => (
            <SourceTile
              key={sourceJoin.name}
              join={sourceJoin}
              nameJoin={presentation.sourceNames[index]}
              hasSignalJoin={presentation.sourceHasSignal[index]}
              icon={sourceIcons[index] ?? ComputerIcon}
            />
          ))}
          <CrButton
            join={presentation.sourceOff}
            size="lg"
            variant="flat"
            className="h-40 flex-col gap-3 text-lg"
            startContent={<HugeiconsIcon icon={VideoOffIcon} size={48} />}
          >
            {strings.presentationPage.pictureOff}
          </CrButton>
        </CardBody>
      </Card>
    </div>
  );
}
