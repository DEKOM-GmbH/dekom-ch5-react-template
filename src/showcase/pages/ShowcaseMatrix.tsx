import { CrButton, CrPresetButton } from "../../core/components";
import { useDigitalJoinValues } from "../../core/joins";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { matrixCrosspoint, showcaseJoinMap } from "../showcaseJoins";

const inputNames = ["Laptop 1", "Laptop 2", "PC", "Kamera", "Teams", "Signage"];
const outputNames = ["Display L", "Display R", "Projektor", "Stream"];

const crosspointsOfOutput = (outputIndex: number) =>
  inputNames.map((_, inputIndex) => matrixCrosspoint(outputIndex, inputIndex));

/** "Display L ← Laptop 1": the current picture of each output */
function RoutingSummaryLine({ outputIndex }: { outputIndex: number }) {
  const routed = useDigitalJoinValues(crosspointsOfOutput(outputIndex));
  const inputIndex = routed.indexOf(true);

  return (
    <li className="flex justify-between gap-4">
      <span className="text-stone-500">{outputNames[outputIndex]}</span>
      <span className="font-medium">
        {inputIndex >= 0 ? inputNames[inputIndex] : "–"}
      </span>
    </li>
  );
}

export default function ShowcaseMatrix() {
  const { matrix } = showcaseJoinMap;

  return (
    <ShowcasePage
      title="Matrix"
      intro="Kreuzschiene als Raster: eine Zeile pro Ausgang, ein Button pro Kreuzungspunkt. Join = 2301 + Ausgang × 10 + Eingang."
    >
      <ShowcaseSection
        title="Video-Kreuzschiene"
        description="Pro Ausgang genau ein Eingang aktiv; der Prozessor verriegelt die Zeile."
        className="col-span-2"
        joins={{ "Kreuzungspunkte (4 × 6)": crosspointsOfOutput(0) }}
        code={`const crosspoint = (output: number, input: number) =>
  digitalJoin(2301 + output * 10 + input);

{outputs.map((_, output) =>
  inputs.map((_, input) => (
    <CrButton join={crosspoint(output, input)} isIconOnly />
  )),
)}`}
      >
        <div className="grid grid-cols-[8rem_repeat(6,1fr)] gap-2">
          <span />
          {inputNames.map((inputName) => (
            <span
              key={inputName}
              className="text-center text-sm font-semibold text-stone-600"
            >
              {inputName}
            </span>
          ))}
          {outputNames.map((outputName, outputIndex) => (
            <div key={outputName} className="contents">
              <span className="self-center text-sm font-semibold text-stone-600">
                {outputName}
              </span>
              {inputNames.map((inputName, inputIndex) => (
                <CrButton
                  key={inputName}
                  join={matrixCrosspoint(outputIndex, inputIndex)}
                  aria-label={`${inputName} auf ${outputName}`}
                  variant="flat"
                  activeColor="secondary"
                  className="h-14 min-w-0"
                >
                  <span className="size-3 rounded-full bg-current opacity-60" />
                </CrButton>
              ))}
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Aktuelles Routing"
        description="Lesbare Zusammenfassung aus denselben Feedbacks."
        joins={{ "Kreuzungspunkte Ausgang 1": crosspointsOfOutput(0) }}
        code={`const routed = useDigitalJoinValues(crosspointsOfOutput(0));
const inputIndex = routed.indexOf(true);`}
      >
        <ul className="flex flex-col gap-2">
          {outputNames.map((outputName, outputIndex) => (
            <RoutingSummaryLine key={outputName} outputIndex={outputIndex} />
          ))}
        </ul>
      </ShowcaseSection>

      <ShowcaseSection
        title="Presets"
        description="Antippen ruft auf, 2 Sekunden halten speichert das aktuelle Routing."
        joins={{ Aufrufen: matrix.presetRecall, Speichern: matrix.presetSave }}
        code={`<CrPresetButton
  recallJoin={joinMap.matrix.presetRecall[0]}
  saveJoin={joinMap.matrix.presetSave[0]}
>
  Vortrag
</CrPresetButton>`}
        bodyClassName="flex-row gap-3"
      >
        {["Vortrag", "Hybrid", "Event"].map((presetName, index) => (
          <CrPresetButton
            key={presetName}
            recallJoin={matrix.presetRecall[index]}
            saveJoin={matrix.presetSave[index]}
            size="lg"
            className="h-20 flex-1"
          >
            {presetName}
          </CrPresetButton>
        ))}
      </ShowcaseSection>
    </ShowcasePage>
  );
}
