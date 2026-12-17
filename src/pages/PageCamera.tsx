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
} from "../core/components";
import { useDigitalJoin } from "../core/joins";
import { joinMap } from "../joins";
import { strings } from "../strings";

const { camera } = joinMap;
const text = strings.cameraPage;

/**
 * Page 300: PTZ control of the room cameras.
 * The processor sends the camera and preset names. It also tells if the selected camera has a home position.
 * If a room has only one camera, remove the camera select buttons.
 */
export default function PageCamera() {
  const isTracking = useDigitalJoin(camera.tracking).value;

  return (
    <div className="flex h-full flex-col gap-6 p-6">
      <div className="shrink-0">
        <Alert
          color={isTracking ? "warning" : "default"}
          title={isTracking ? text.trackingOn : text.trackingOff}
        />
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_auto_1fr] gap-6">
        <Card>
          <CardHeader className="px-6 text-lg font-semibold">
            {text.camera}
          </CardHeader>
          <CardBody className="gap-4 px-6">
            {camera.select.map((selectJoin, index) => (
              <CrButton
                key={selectJoin.name}
                join={selectJoin}
                size="lg"
                className="h-16 text-lg"
              >
                <CrSerialText
                  join={camera.names[index]}
                  fallback={`${text.camera} ${index + 1}`}
                />
              </CrButton>
            ))}
            <div className="mt-auto flex flex-col gap-2">
              <CrToggle join={camera.tracking} size="md">
                {text.followSpeaker}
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
              centerVisibleJoin={camera.homeAvailable}
              centerLabel={
                <HugeiconsIcon
                  icon={Home01Icon}
                  size={28}
                  aria-label={text.home}
                />
              }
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
                aria-label={text.zoomIn}
              >
                <HugeiconsIcon icon={ZoomInIcon} size={32} />
              </CrButton>
              <span className="text-xs font-semibold text-stone-500">
                {text.zoom}
              </span>
              <CrButton
                join={camera.zoomOut}
                isDisabled={isTracking}
                isIconOnly
                radius="full"
                variant="light"
                className="size-16"
                aria-label={text.zoomOut}
              >
                <HugeiconsIcon icon={ZoomOutIcon} size={32} />
              </CrButton>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex-col items-start px-6">
            <span className="text-lg font-semibold">{text.presets}</span>
            <span className="text-sm text-stone-500">{text.presetHint}</span>
          </CardHeader>
          <CardBody className="flex flex-col gap-2 px-6">
            {camera.presetRecall.map((recallJoin, index) => (
              <CrPresetButton
                key={recallJoin.name}
                recallJoin={recallJoin}
                saveJoin={camera.presetSave[index]}
                isDisabled={isTracking}
                size="lg"
                className="h-12 shrink-0 text-lg"
              >
                <CrSerialText
                  join={camera.presetNames[index]}
                  fallback={`Position ${index + 1}`}
                />
              </CrPresetButton>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
