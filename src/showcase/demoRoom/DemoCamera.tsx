import { Alert, Card, CardBody, CardHeader } from "@heroui/react";
import {
  Home01Icon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CrButton,
  CrDirectionPad,
  CrPresetButton,
  CrSerialText,
  CrToggle,
} from "../../core/components";
import { useDigitalJoin } from "../../core/joins";
import { showcaseJoinMap } from "../showcaseJoins";

const { camera } = showcaseJoinMap;
const cameraNames = ["Kamera vorne", "Kamera hinten"];
const presetNames = ["Totale", "Tisch", "Rednerpult", "Whiteboard"];

/** Demo page 400: PTZ control of the conference cameras */
export default function DemoCamera() {
  const isTracking = useDigitalJoin(camera.tracking).value;

  return (
    <div className="flex h-full flex-col gap-6 p-6">
      <div className="shrink-0">
        <Alert
          color={isTracking ? "warning" : "default"}
          title={
            isTracking
              ? "Sprecherverfolgung ist an: die Kamera folgt der Person, die spricht."
              : "Die Steuerung bewegt die Kamera, die gerade im Meeting zu sehen ist."
          }
        />
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_auto_1fr] gap-6">
        <Card>
          <CardHeader className="px-6 text-lg font-semibold">Kamera</CardHeader>
          <CardBody className="gap-4 px-6">
            {camera.select.map((selectJoin, index) => (
              <CrButton
                key={selectJoin.name}
                join={selectJoin}
                size="lg"
                className="h-16 text-lg"
              >
                {cameraNames[index]}
              </CrButton>
            ))}
            <div className="mt-auto flex flex-col gap-2">
              <CrToggle join={camera.tracking} size="md">
                Sprecher folgen
              </CrToggle>
              <CrSerialText
                join={camera.position}
                fallback="–"
                className="text-sm text-stone-500"
              />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex-row items-center gap-6 px-8">
            <CrDirectionPad
              upJoin={camera.up}
              downJoin={camera.down}
              leftJoin={camera.left}
              rightJoin={camera.right}
              centerJoin={camera.home}
              centerLabel={<HugeiconsIcon icon={Home01Icon} size={28} />}
              isDisabled={isTracking}
              className="size-64"
            />
            <div className="flex flex-col items-center gap-2 rounded-full bg-default-100 p-2 shadow-inner">
              <CrButton
                join={camera.zoomIn}
                isDisabled={isTracking}
                isIconOnly
                radius="full"
                variant="light"
                className="size-16"
                aria-label="Zoom hinein"
              >
                <HugeiconsIcon icon={ZoomInIcon} size={32} />
              </CrButton>
              <span className="text-xs font-semibold text-stone-500">ZOOM</span>
              <CrButton
                join={camera.zoomOut}
                isDisabled={isTracking}
                isIconOnly
                radius="full"
                variant="light"
                className="size-16"
                aria-label="Zoom heraus"
              >
                <HugeiconsIcon icon={ZoomOutIcon} size={32} />
              </CrButton>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex-col items-start px-6">
            <span className="text-lg font-semibold">Positionen</span>
            <span className="text-sm text-stone-500">
              Halten speichert die Position
            </span>
          </CardHeader>
          <CardBody className="flex flex-col gap-2 px-6">
            {presetNames.map((presetName, index) => (
              <CrPresetButton
                key={presetName}
                recallJoin={camera.presetRecall[index]}
                saveJoin={camera.presetSave[index]}
                isDisabled={isTracking}
                size="lg"
                className="h-12 shrink-0 text-lg"
              >
                {presetName}
              </CrPresetButton>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
