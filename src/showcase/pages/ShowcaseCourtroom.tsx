import { Button, Chip } from "@heroui/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  JusticeScale01Icon,
  PowerServiceIcon,
  Tick02Icon,
  Tv01Icon,
  UserCheck01Icon,
  UserIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { CrButton, CrConfirmButton } from "../../core/components";
import { useDigitalJoin, useDigitalJoinValues } from "../../core/joins";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import { showcaseJoinMap } from "../showcaseJoins";

const { courtroom } = showcaseJoinMap;

/** Seats in the sequence of courtroom.seats. Their positions are in percent of the plan. */
const seats = [
  { label: "Vorsitz", left: 50, top: 14 },
  { label: "Beisitz links", left: 32, top: 14 },
  { label: "Beisitz rechts", left: 68, top: 14 },
  { label: "Protokoll", left: 12, top: 34 },
  { label: "Zeuge", left: 50, top: 50 },
  { label: "Klage", left: 18, top: 70 },
  { label: "Anwalt Klage", left: 34, top: 70 },
  { label: "Anwalt Beklagt", left: 66, top: 70 },
  { label: "Beklagt", left: 82, top: 70 },
];

/**
 * Attendance on a drawing of the room: each seat is a toggle at its position.
 * It is faster to read than a list. The processor can use it for microphones,
 * name signs or the minutes.
 */
function SeatingPlan({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative aspect-[16/6] w-full overflow-hidden rounded-2xl border-2 border-stone-300 bg-stone-50 ${className}`}
    >
      {/* Bench, witness stand and public area, behind the seats */}
      <div className="absolute inset-x-[22%] top-[4%] h-[22%] rounded-xl bg-stone-200" />
      <div className="absolute inset-x-[42%] top-[42%] h-[16%] rounded-xl bg-stone-200" />
      <div className="absolute inset-x-0 bottom-0 flex h-[12%] items-center justify-center border-t-2 border-dashed border-stone-300 text-sm text-stone-500">
        Zuschauer
      </div>
      {seats.map((seat, index) => (
        <CrButton
          key={seat.label}
          join={courtroom.seats[index]}
          activeColor="success"
          variant="flat"
          size="sm"
          className="absolute h-14 w-28 -translate-x-1/2 -translate-y-1/2 flex-col gap-0 text-xs"
          style={{ left: `${seat.left}%`, top: `${seat.top}%` }}
        >
          <HugeiconsIcon icon={UserIcon} size={20} />
          {seat.label}
        </CrButton>
      ))}
    </div>
  );
}

function useAttendance() {
  const present = useDigitalJoinValues(courtroom.seats);
  return {
    presentCount: present.filter(Boolean).length,
    presentLabels: seats
      .filter((_, index) => present[index])
      .map((seat) => seat.label),
  };
}

const wizardSteps = ["Willkommen", "Anwesenheit", "Anlage starten"];

/** Step circles with a line between them. Completed steps show a tick. */
function WizardSteps({ currentStep }: { currentStep: number }) {
  return (
    <ol className="flex items-center gap-3">
      {wizardSteps.map((label, index) => {
        const isDone = index < currentStep;
        const isCurrent = index === currentStep;
        return (
          <li key={label} className="flex flex-1 items-center gap-3">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-full font-bold transition-colors ${isDone || isCurrent ? "bg-primary text-white" : "bg-default-200"}`}
            >
              {isDone ? (
                <HugeiconsIcon icon={Tick02Icon} size={20} />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={`whitespace-nowrap font-medium ${isCurrent ? "" : "text-stone-500"}`}
            >
              {label}
            </span>
            {index < wizardSteps.length - 1 && (
              <span
                className={`h-1 flex-1 rounded-full ${isDone ? "bg-primary" : "bg-default-200"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Start in three steps, as in a court session: first the attendance, then switch on */
function StartWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const isRunning = useDigitalJoin(courtroom.systemRunning).value;
  const { presentCount } = useAttendance();

  return (
    <div className="flex flex-col gap-6">
      <WizardSteps currentStep={isRunning ? wizardSteps.length : currentStep} />

      <div className="flex min-h-[18rem] flex-col justify-center">
        {currentStep === 0 && (
          <div className="flex flex-col items-center gap-4 text-center">
            <HugeiconsIcon
              icon={JusticeScale01Icon}
              size={72}
              className="text-primary"
            />
            <h3 className="text-3xl font-semibold">Sitzungssaal 1.04</h3>
            <p className="max-w-lg text-lg text-stone-500">
              Bitte erfassen Sie zuerst, wer anwesend ist. Danach wird die
              Medientechnik gestartet.
            </p>
          </div>
        )}
        {currentStep === 1 && <SeatingPlan />}
        {currentStep === 2 && (
          <div className="flex flex-col items-center gap-6 text-center">
            <Chip size="lg" variant="flat" color="success">
              {presentCount} von {seats.length} Plätzen besetzt
            </Chip>
            {isRunning ? (
              <>
                <p className="flex items-center gap-2 text-2xl font-semibold text-success">
                  <HugeiconsIcon icon={Tick02Icon} size={32} />
                  Anlage läuft
                </p>
                <CrButton
                  join={courtroom.stopSystem}
                  variant="flat"
                  onPressUp={() => setCurrentStep(0)}
                >
                  Demo zurücksetzen
                </CrButton>
              </>
            ) : (
              <CrButton
                join={courtroom.startSystem}
                color="primary"
                size="lg"
                className="h-20 w-80 text-xl"
                startContent={
                  <HugeiconsIcon icon={PowerServiceIcon} size={30} />
                }
              >
                Anlage starten
              </CrButton>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <Button
          size="lg"
          variant="flat"
          isDisabled={currentStep === 0 || isRunning}
          onPress={() => setCurrentStep(currentStep - 1)}
          startContent={<HugeiconsIcon icon={ArrowLeft01Icon} size={22} />}
        >
          Zurück
        </Button>
        <Button
          size="lg"
          color="primary"
          isDisabled={currentStep === wizardSteps.length - 1}
          onPress={() => setCurrentStep(currentStep + 1)}
          endContent={<HugeiconsIcon icon={ArrowRight01Icon} size={22} />}
        >
          Weiter
        </Button>
      </div>
    </div>
  );
}

/** The same seat joins, as a list: the data for the minutes or a name display */
function AttendanceList() {
  const { presentCount, presentLabels } = useAttendance();

  return (
    <div className="flex flex-col gap-3">
      <span className="flex items-center gap-2 text-lg font-semibold">
        <HugeiconsIcon icon={UserCheck01Icon} size={24} />
        {presentCount} anwesend
      </span>
      <div className="flex flex-wrap gap-2">
        {presentLabels.length === 0 && (
          <span className="text-stone-500">Noch niemand erfasst</span>
        )}
        {presentLabels.map((label) => (
          <Chip key={label} variant="flat" color="success">
            {label}
          </Chip>
        ))}
      </div>
    </div>
  );
}

/** A display drawing with its on-air state */
function DisplayState({
  label,
  isShowing,
}: {
  label: string;
  isShowing: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <div
        className={`grid aspect-video w-full place-items-center rounded-md border-4 border-zinc-800 transition-colors duration-500 ${isShowing ? "bg-gradient-to-br from-secondary-400 to-secondary-700 text-white" : "bg-zinc-950 text-zinc-600"}`}
      >
        <HugeiconsIcon icon={isShowing ? ViewIcon : Tv01Icon} size={32} />
      </div>
      <span className="text-sm font-medium text-stone-500">{label}</span>
    </div>
  );
}

function EvidenceDisplays() {
  const isOnPublic = useDigitalJoin(courtroom.showOnPublicDisplay).value;
  const isOnBench = useDigitalJoin(courtroom.showOnBenchDisplay).value;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4">
        <DisplayState label="Richterbank" isShowing={isOnBench} />
        <DisplayState label="Zuschauer" isShowing={isOnPublic} />
      </div>
      <div className="flex gap-4">
        <CrButton
          join={courtroom.showOnBenchDisplay}
          size="lg"
          className="h-14 flex-1"
        >
          Nur Richterbank
        </CrButton>
        <CrConfirmButton
          join={courtroom.showOnPublicDisplay}
          isConfirmNeeded={!isOnPublic}
          confirmTitle="Öffentlich zeigen?"
          confirmMessage="Das Beweismittel ist dann auf dem Zuschauer-Display für alle im Saal sichtbar."
          confirmLabel="Öffentlich zeigen"
          confirmColor="warning"
          activeColor="warning"
          size="lg"
          className="h-14 flex-1"
        >
          Öffentlich
        </CrConfirmButton>
      </div>
    </div>
  );
}

/** Gallery page: patterns from court and council rooms */
export default function ShowcaseCourtroom() {
  return (
    <ShowcasePage
      title="Sitzungssaal"
      intro="Muster aus Gerichts- und Ratssälen: Start mit Anwesenheit, Sitzplan als Bedienfläche, Inhalte erst nach Rückfrage öffentlich."
    >
      <ShowcaseSection
        title="Start-Assistent mit Sitzplan"
        description="Statt eines einzelnen Start-Buttons führt der Assistent durch die Schritte. Jeder Platz ist ein Toggle an seiner Stelle im Raum."
        joins={{
          Plätze: courtroom.seats,
          "Anlage starten": courtroom.startSystem,
          "Anlage läuft": courtroom.systemRunning,
        }}
        code={`<CrButton
  join={joinMap.courtroom.seats[0]}
  activeColor="success"
  className="absolute -translate-x-1/2 -translate-y-1/2"
  style={{ left: "50%", top: "14%" }}
>
  Vorsitz
</CrButton>`}
        className="col-span-2"
      >
        <StartWizard />
      </ShowcaseSection>

      <ShowcaseSection
        title="Anwesenheit als Liste"
        description="Dieselben Joins wie der Sitzplan, nur anders gelesen: für Protokoll oder Namensschilder."
        joins={{ Plätze: courtroom.seats }}
      >
        <AttendanceList />
      </ShowcaseSection>

      <ShowcaseSection
        title="Öffentlich erst nach Rückfrage"
        description="Was alle sehen, wird bestätigt; was nur die Richterbank sieht, schaltet sofort."
        joins={{
          Richterbank: courtroom.showOnBenchDisplay,
          Öffentlich: courtroom.showOnPublicDisplay,
        }}
        code={`<CrConfirmButton
  join={joinMap.evidence.showOnPublicDisplay}
  isConfirmNeeded={!isOnPublic}
  confirmTitle="Öffentlich zeigen?"
  confirmMessage="Das Beweismittel ist dann für alle im Saal sichtbar."
  confirmLabel="Öffentlich zeigen"
>
  Öffentlich
</CrConfirmButton>`}
      >
        <EvidenceDisplays />
      </ShowcaseSection>
    </ShowcasePage>
  );
}
