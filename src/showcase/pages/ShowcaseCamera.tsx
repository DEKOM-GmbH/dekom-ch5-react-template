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
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { camera } = showcaseJoinMap;
const presetNames = ["Totale", "Pult", "Bühne", "Publikum", "Tafel", "Gast"];

export default function ShowcaseCamera() {
  return (
    <ShowcasePage
      title="Kamera"
      intro="PTZ-Steuerung: Richtungen und Zoom als Momentary, Presets mit Antippen/Halten."
    >
      <ShowcaseSection
        title="Schwenken, Neigen, Zoomen"
        description="Die Kamera fährt, solange gedrückt wird. Die Mitte fährt in die Grundstellung."
        joins={{
          Hoch: camera.up,
          Runter: camera.down,
          Links: camera.left,
          Rechts: camera.right,
          Grundstellung: camera.home,
          "Zoom +": camera.zoomIn,
          "Zoom −": camera.zoomOut,
        }}
        code={`<CrDirectionPad
  upJoin={joinMap.camera.up}
  downJoin={joinMap.camera.down}
  leftJoin={joinMap.camera.left}
  rightJoin={joinMap.camera.right}
  centerJoin={joinMap.camera.home}
/>`}
        bodyClassName="flex-row items-center justify-center gap-10"
      >
        <CrDirectionPad
          upJoin={camera.up}
          downJoin={camera.down}
          leftJoin={camera.left}
          rightJoin={camera.right}
          centerJoin={camera.home}
          centerLabel={<HugeiconsIcon icon={Home01Icon} size={28} />}
        />
        <div className="flex flex-col items-center gap-2 rounded-full bg-default-100 p-2 shadow-inner">
          <CrButton
            join={camera.zoomIn}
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
            isIconOnly
            radius="full"
            variant="light"
            className="size-16"
            aria-label="Zoom heraus"
          >
            <HugeiconsIcon icon={ZoomOutIcon} size={32} />
          </CrButton>
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Presets"
        description="Antippen fährt an, 2 Sekunden halten speichert die aktuelle Position."
        joins={{ Aufrufen: camera.presetRecall, Speichern: camera.presetSave }}
        code={`<CrPresetButton
  recallJoin={joinMap.camera.presetRecall[0]}
  saveJoin={joinMap.camera.presetSave[0]}
>
  Totale
</CrPresetButton>`}
      >
        <div className="grid grid-cols-3 gap-3">
          {presetNames.map((presetName, index) => (
            <CrPresetButton
              key={presetName}
              recallJoin={camera.presetRecall[index]}
              saveJoin={camera.presetSave[index]}
              size="lg"
              className="h-20"
            >
              {presetName}
            </CrPresetButton>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Status"
        description="Auto-Tracking an/aus, Position als Text vom Prozessor."
        joins={{ Tracking: camera.tracking, Position: camera.position }}
        code={`<CrToggle join={joinMap.camera.tracking}>Sprecher folgen</CrToggle>
<CrSerialText join={joinMap.camera.position} />`}
      >
        <CrToggle join={camera.tracking}>Sprecher automatisch folgen</CrToggle>
        <CrSerialText
          join={camera.position}
          fallback="–"
          className="font-mono text-sm text-stone-500"
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Ohne Mitte"
        description="Nicht jede Kamera hat eine Grundstellung. Ohne Funktion bleibt die Mitte leer; per Join kann der Prozessor sie je Kamera ein- und ausblenden."
        joins={{ Hoch: camera.up, Runter: camera.down }}
        code={`<CrDirectionPad
  upJoin={joinMap.camera.up}
  downJoin={joinMap.camera.down}
  leftJoin={joinMap.camera.left}
  rightJoin={joinMap.camera.right}
  centerJoin={joinMap.camera.home}
  showCenterButton={false}            // fest aus
  centerVisibleJoin={joinMap.camera.homeAvailable}  // oder vom Prozessor
/>`}
        bodyClassName="items-center"
      >
        <CrDirectionPad
          upJoin={camera.up}
          downJoin={camera.down}
          leftJoin={camera.left}
          rightJoin={camera.right}
          centerJoin={camera.home}
          showCenterButton={false}
        />
      </ShowcaseSection>
    </ShowcasePage>
  );
}
