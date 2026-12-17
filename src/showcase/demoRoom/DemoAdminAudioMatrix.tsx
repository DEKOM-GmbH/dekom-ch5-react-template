import { Card, CardBody } from "@heroui/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CrButton, CrLevelMeter, CrMuteButton } from "../../core/components";
import { useDigitalJoin } from "../../core/joins";
import { joinMap } from "../../joins";
import { audioMatrixCrosspoint, showcaseJoinMap } from "../showcaseJoins";
import { audioInputs, audioOutputs } from "./matrixDevices";

const { audioMatrix } = showcaseJoinMap;

/** The first four inputs are the room microphones. Their meters come from the joins of the template. */
const inputLevels = joinMap.microphones.levels;

/** One crosspoint. It toggles. Two or more inputs can go to the same output (it is a mixer). */
function Crosspoint({
  outputIndex,
  inputIndex,
}: {
  outputIndex: number;
  inputIndex: number;
}) {
  const join = audioMatrixCrosspoint(outputIndex, inputIndex);
  const isOn = useDigitalJoin(join).value;

  return (
    <CrButton
      join={join}
      aria-label={`${audioInputs[inputIndex]} auf ${audioOutputs[outputIndex]}`}
      variant={isOn ? "solid" : "flat"}
      className="h-10 min-w-0"
    >
      {isOn && <HugeiconsIcon icon={Tick02Icon} size={22} />}
    </CrButton>
  );
}

/**
 * Demo admin page 1400: shows which inputs go to which outputs of the DSP.
 * An audio output can mix all inputs. A video output cannot.
 */
export default function DemoAdminAudioMatrix() {
  return (
    <div className="flex flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Audiomatrix</h1>
        <p className="text-stone-500">
          Zeile = Eingang, Spalte = Ausgang. Jeder Ausgang mischt alle
          angehakten Eingänge.
        </p>
      </div>
      <Card>
        <CardBody className="p-5">
          <div
            className="grid items-center gap-x-3 gap-y-1"
            style={{
              gridTemplateColumns: `11rem 5rem repeat(${audioOutputs.length}, minmax(0, 1fr))`,
            }}
          >
            <span />
            <span />
            {audioOutputs.map((outputName, outputIndex) => (
              <div
                key={outputName}
                className="flex items-center justify-center gap-2 pb-1"
              >
                <span className="text-sm font-semibold text-stone-600">
                  {outputName}
                </span>
                <CrMuteButton
                  join={audioMatrix.outputMutes[outputIndex]}
                  device="speaker"
                  size="sm"
                  iconSize={18}
                />
              </div>
            ))}
            {audioInputs.map((inputName, inputIndex) => (
              <div key={inputName} className="contents">
                <span className="font-semibold">{inputName}</span>
                {inputLevels[inputIndex] ? (
                  <CrLevelMeter
                    join={inputLevels[inputIndex]}
                    orientation="horizontal"
                    segments={10}
                    className="h-3"
                  />
                ) : (
                  <span />
                )}
                {audioOutputs.map((outputName, outputIndex) => (
                  <Crosspoint
                    key={outputName}
                    outputIndex={outputIndex}
                    inputIndex={inputIndex}
                  />
                ))}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
