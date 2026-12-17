import type { IconSvgElement } from "@hugeicons/react";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";
import type { DigitalJoin } from "../joins";
import { useDigitalJoin } from "../joins/useJoins";

export interface JoinOverlayProps {
  /** High = the overlay shows. Only the processor can remove it. The user cannot. */
  join: DigitalJoin;
  title: string;
  hint?: string;
  icon?: IconSvgElement;
  /** danger: red that pulses (fire alarm). info: calm (room combined, maintenance). */
  tone?: "danger" | "info";
  /** Extra content, for example a button that the user can still use */
  children?: ReactNode;
}

/** Full-screen state that the processor sets on the panel: fire alarm, room combined, service mode */
export function JoinOverlay({
  join,
  title,
  hint,
  icon,
  tone = "info",
  children,
}: JoinOverlayProps) {
  const isShown = useDigitalJoin(join).value;
  if (!isShown) return null;

  const toneClass =
    tone === "danger"
      ? "bg-danger/90 animate-pulse text-white"
      : "bg-secondary/90 text-white";

  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center gap-6 text-center backdrop-blur-sm ${toneClass}`}
    >
      {icon && <HugeiconsIcon icon={icon} size={96} />}
      <p className="text-4xl font-bold">{title}</p>
      {hint && <p className="max-w-2xl text-xl opacity-90">{hint}</p>}
      {children}
    </div>
  );
}
