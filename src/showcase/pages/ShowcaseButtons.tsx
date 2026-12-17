import { CircularProgress } from "@heroui/react";
import { ProjectorIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CrAnalogButton,
  CrButton,
  CrHoldToConfirmButton,
  CrMuteButton,
  CrToggle,
} from "../../core/components";
import { useAnalogJoin, useDigitalJoin } from "../../core/joins";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { buttons } = showcaseJoinMap;
const sceneNames = ["Präsentation", "Video", "Diskussion", "Pause"];
const variants = ["solid", "bordered", "flat", "faded", "shadow"] as const;
const displayInputs = ["HDMI 1", "HDMI 2", "DisplayPort", "Stream"];

/** A button with a live status ring: the power state, and the warm-up progress around it */
function ProjectorPowerButton() {
  const isOn = useDigitalJoin(buttons.projectorPower).value;
  const warmup = useAnalogJoin(buttons.projectorWarmup).value / 65535;
  const isWarmingUp = warmup > 0 && warmup < 1;

  return (
    <div className="relative grid size-36 place-items-center">
      <CircularProgress
        aria-label="Aufwärmen"
        value={isOn ? (isWarmingUp ? warmup * 100 : 100) : 0}
        color={isWarmingUp ? "warning" : "success"}
        strokeWidth={3}
        classNames={{ base: "absolute inset-0", svg: "size-36" }}
      />
      <CrButton
        join={buttons.projectorPower}
        isIconOnly
        radius="full"
        activeColor={isWarmingUp ? "warning" : "success"}
        className="size-24"
        aria-label="Projektor"
      >
        <HugeiconsIcon icon={ProjectorIcon} size={40} />
      </CrButton>
    </div>
  );
}

export default function ShowcaseButtons() {
  const isFloorOff = useDigitalJoin(buttons.floorIsOff).value;

  return (
    <ShowcasePage
      title="Buttons"
      intro="Jeder Button sendet High beim Drücken und Low beim Loslassen. Was er anzeigt, entscheidet immer das Feedback vom Prozessor."
    >
      <ShowcaseSection
        title="Momentary"
        description="High solange der Finger drauf ist: Lautstärke halten, Kamera fahren."
        joins={{ Press: buttons.momentary }}
        code={`<CrButton join={joinMap.audio.volumeUp}>Lauter</CrButton>`}
      >
        <CrButton join={buttons.momentary} size="lg" className="h-20">
          Gedrückt halten
        </CrButton>
      </ShowcaseSection>

      <ShowcaseSection
        title="Toggle per Prozessor"
        description="Der Button pulst nur; der Prozessor schaltet um und meldet den Zustand zurück."
        joins={{ "Press + Feedback": buttons.toggle }}
        code={`<CrButton join={joinMap.room.lights}>Licht</CrButton>
<CrToggle join={joinMap.room.lights}>Licht</CrToggle>`}
        bodyClassName="flex-row items-center gap-6"
      >
        <CrButton join={buttons.toggle} size="lg" className="h-20 flex-1">
          Licht
        </CrButton>
        <CrToggle join={buttons.toggle}>Gleicher Join als Schalter</CrToggle>
      </ShowcaseSection>

      <ShowcaseSection
        title="Verriegelte Gruppe"
        description="Szenen, Quellen, Modi: genau einer ist aktiv. Die Verriegelung macht der Prozessor."
        joins={{ Szenen: buttons.scenes }}
        code={`{joinMap.scenes.map((join, index) => (
  <CrButton key={join.name} join={join}>{sceneNames[index]}</CrButton>
))}`}
      >
        <div className="grid grid-cols-4 gap-3">
          {buttons.scenes.map((join, index) => (
            <CrButton
              key={join.name}
              join={join}
              size="lg"
              className="h-20 min-w-0 px-2"
            >
              {sceneNames[index]}
            </CrButton>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Stummschalten"
        description="Rot heißt stumm. Icon wechselt mit dem Feedback."
        joins={{
          Mikrofon: buttons.microphoneMute,
          Lautsprecher: buttons.speakerMute,
        }}
        code={`<CrMuteButton join={joinMap.audio.microphoneMute} device="microphone" />
<CrMuteButton join={joinMap.audio.speakerMute} device="speaker" size="lg" />`}
        bodyClassName="flex-row items-center gap-4"
      >
        <CrMuteButton join={buttons.microphoneMute} device="microphone" />
        <CrMuteButton
          join={buttons.speakerMute}
          device="speaker"
          size="lg"
          iconSize={40}
          className="size-20"
        />
        <CrMuteButton
          join={buttons.microphoneMute}
          device="microphone"
          radius="full"
          variant="bordered"
          className="size-16"
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="HeroUI-Varianten"
        description="Alle Button-Props von HeroUI gehen durch: variant, radius, size, startContent ..."
        joins={{ Varianten: buttons.variants }}
        code={`<CrButton join={join} variant="bordered" radius="full" activeColor="secondary">`}
      >
        <div className="flex flex-wrap gap-3">
          {variants.map((variant, index) => (
            <CrButton
              key={variant}
              join={buttons.variants[index]}
              variant={variant}
              activeColor="secondary"
              radius={index % 2 === 0 ? "lg" : "full"}
            >
              {variant}
            </CrButton>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Sichtbar, gesperrt, lädt"
        description="Der Prozessor blendet aus, sperrt oder zeigt einen Spinner, ohne Code im Panel."
        joins={{
          Ziel: buttons.demoTarget,
          visibleJoin: buttons.demoVisible,
          enabledJoin: buttons.demoEnabled,
          loadingJoin: buttons.demoLoading,
        }}
        code={`<CrButton
  join={joinMap.display.power}
  visibleJoin={joinMap.display.installed}
  enabledJoin={joinMap.display.ready}
  loadingJoin={joinMap.display.warmingUp}
>`}
        bodyClassName="flex-row items-center gap-6"
      >
        <div className="flex flex-col gap-2">
          <CrToggle join={buttons.demoVisible} size="sm">
            sichtbar
          </CrToggle>
          <CrToggle join={buttons.demoEnabled} size="sm">
            aktiv
          </CrToggle>
          <CrToggle join={buttons.demoLoading} size="sm">
            lädt
          </CrToggle>
        </div>
        <CrButton
          join={buttons.demoTarget}
          visibleJoin={buttons.demoVisible}
          enabledJoin={buttons.demoEnabled}
          loadingJoin={buttons.demoLoading}
          size="lg"
          color="primary"
          className="h-20 flex-1"
        >
          Display ein
        </CrButton>
      </ShowcaseSection>

      <ShowcaseSection
        title="Halten zum Bestätigen"
        description="Für Aktionen, die nicht aus Versehen passieren dürfen. Loslassen bricht ab."
        joins={{ "Pulse nach 1,5 s": buttons.floorOff }}
        code={`<CrHoldToConfirmButton join={joinMap.power.floorOff} holdingLabel="Halten…">
  Ganze Etage aus
</CrHoldToConfirmButton>`}
      >
        <CrHoldToConfirmButton
          join={buttons.floorOff}
          holdingLabel="Halten..."
          color="danger"
          size="lg"
          className="h-20"
        >
          Ganze Etage ausschalten
        </CrHoldToConfirmButton>
        <p className="text-sm text-stone-500">
          Etage: {isFloorOff ? "aus" : "an"}
        </p>
      </ShowcaseSection>

      <ShowcaseSection
        title="Status-Ring"
        description="Button mit Fortschritt drumherum: Projektor wärmt auf (gelb), dann bereit (grün)."
        joins={{
          Power: buttons.projectorPower,
          Aufwärmen: buttons.projectorWarmup,
        }}
        code={`<CircularProgress value={warmup * 100} classNames={{ base: "absolute inset-0" }} />
<CrButton join={joinMap.projector.power} isIconOnly radius="full" />`}
        bodyClassName="items-center"
      >
        <ProjectorPowerButton />
      </ShowcaseSection>

      <ShowcaseSection
        title="Ein Analog-Join, ein Wert pro Button"
        description="Eingangswahl, Layout, Sprache: jeder Button sendet seinen Wert, aktiv ist der, dessen Wert zurückkommt. Spart einen Digital-Join pro Auswahl."
        joins={{ "Wert + Feedback": buttons.displayInput }}
        code={`<CrAnalogButton join={joinMap.display.input} value={2}>
  HDMI 2
</CrAnalogButton>`}
        bodyClassName="grid grid-cols-4 gap-3"
      >
        {displayInputs.map((label, index) => (
          <CrAnalogButton
            key={label}
            join={buttons.displayInput}
            value={index + 1}
            size="lg"
            className="h-16 min-w-0 px-2"
          >
            {label}
          </CrAnalogButton>
        ))}
      </ShowcaseSection>
    </ShowcasePage>
  );
}
