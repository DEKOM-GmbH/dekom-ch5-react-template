import { Card, CardBody } from "@heroui/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CrButton } from "../../core/components";
import { useDigitalJoinValues } from "../../core/joins";
import { videoMatrixCrosspoint } from "../showcaseJoins";
import { videoInputs, videoOutputs } from "./matrixDevices";

const crosspointsOfOutput = (outputIndex: number) =>
  videoInputs.map((_, inputIndex) =>
    videoMatrixCrosspoint(outputIndex, inputIndex),
  );

/** One output: name, the current picture, and one button for each input */
function OutputRow({ outputIndex }: { outputIndex: number }) {
  const output = videoOutputs[outputIndex];
  const routed = useDigitalJoinValues(crosspointsOfOutput(outputIndex));
  const routedInput = videoInputs[routed.indexOf(true)] ?? "–";

  return (
    <div className="contents">
      <div className="flex flex-col justify-center pr-2">
        <span className="font-semibold">{output.name}</span>
        <span className="text-xs text-stone-500">
          {output.zone} · {routedInput}
        </span>
      </div>
      {videoInputs.map((inputName, inputIndex) => {
        const isRouted = routed[inputIndex];
        const isOff = inputIndex === videoInputs.length - 1;
        return (
          <CrButton
            key={inputName}
            join={videoMatrixCrosspoint(outputIndex, inputIndex)}
            aria-label={`${inputName} auf ${output.name}`}
            activeColor={isOff ? "default" : "primary"}
            variant={isRouted ? "solid" : "flat"}
            className={`h-12 min-w-0 ${isOff && isRouted ? "bg-stone-500 text-white" : ""}`}
          >
            {isRouted && <HugeiconsIcon icon={Tick02Icon} size={26} />}
          </CrButton>
        );
      })}
    </div>
  );
}

/**
 * Demo admin page 1300: video crosspoints, one row for each output.
 * The processor interlocks each row: one input for each output. "Aus" removes the picture.
 */
export default function DemoAdminVideoMatrix() {
  return (
    <div className="flex flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Videomatrix</h1>
        <p className="text-stone-500">
          Zeile = Ausgang, Spalte = Quelle. Antippen schaltet die Quelle auf den
          Ausgang.
        </p>
      </div>
      <Card>
        <CardBody className="p-5">
          <div
            className="grid items-center gap-2"
            style={{
              gridTemplateColumns: `11rem repeat(${videoInputs.length}, minmax(0, 1fr))`,
            }}
          >
            <span />
            {videoInputs.map((inputName) => (
              <span
                key={inputName}
                className="pb-1 text-center text-sm font-semibold leading-tight text-stone-600"
              >
                {inputName}
              </span>
            ))}
            {videoOutputs.map((output, outputIndex) => (
              <OutputRow key={output.name} outputIndex={outputIndex} />
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
