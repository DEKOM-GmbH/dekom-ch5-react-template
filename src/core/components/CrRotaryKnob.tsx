import { useRef } from "react";
import type { AnalogJoin } from "../joins";
import { useAnalogDrag } from "../joins/useAnalogDrag";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrRotaryKnobProps extends Omit<JoinStateProps, "loadingJoin"> {
  join: AnalogJoin;
  feedbackJoin?: AnalogJoin;
  minimum?: number;
  maximum?: number;
  /** The text in the middle, for example (value) => `${value / 10} °C`. Default: percent. */
  formatValue?: (value: number) => string;
  label?: string;
  /** Diameter in px. Default 160. */
  size?: number;
  /** Moves in steps of this size (in join units) while you turn the knob */
  step?: number;
  className?: string;
}

// The knob uses a 270° arc: from -135° (minimum) to +135° (maximum). 0° = up.
const sweepDegrees = 270;
const startDegrees = -135;

const polarPoint = (center: number, radius: number, degrees: number) => {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return {
    x: center + radius * Math.cos(radians),
    y: center + radius * Math.sin(radians),
  };
};

const arcPath = (
  center: number,
  radius: number,
  fromDegrees: number,
  toDegrees: number,
) => {
  const start = polarPoint(center, radius, fromDegrees);
  const end = polarPoint(center, radius, toDegrees);
  const largeArc = toDegrees - fromDegrees > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
};

/**
 * Analog control that you turn to set a value: bass/treble, setpoints, gain.
 * Drag around the center. It operates with touch, mouse and pen.
 */
export function CrRotaryKnob({
  join,
  feedbackJoin,
  minimum = 0,
  maximum = 65535,
  formatValue,
  label,
  size = 160,
  step = 1,
  visibleJoin,
  enabledJoin,
  className = "",
}: CrRotaryKnobProps) {
  const { shownValue, isDragging, drag, release } = useAnalogDrag({
    join,
    feedbackJoin,
  });
  const { isVisible, isEnabled } = useJoinState({ visibleJoin, enabledJoin });
  const svgElement = useRef<SVGSVGElement>(null);

  const fraction = Math.min(
    1,
    Math.max(0, (shownValue - minimum) / (maximum - minimum)),
  );
  const valueDegrees = startDegrees + fraction * sweepDegrees;
  const center = 50;
  const knobPoint = polarPoint(center, 38, valueDegrees);

  const valueFromPointer = (event: React.PointerEvent) => {
    const box = svgElement.current!.getBoundingClientRect();
    const deltaX = event.clientX - (box.left + box.width / 2);
    const deltaY = event.clientY - (box.top + box.height / 2);
    // 0° = up, clockwise is positive, the same as the arc
    let degrees = (Math.atan2(deltaX, -deltaY) * 180) / Math.PI;
    degrees = Math.min(135, Math.max(-135, degrees));
    const rawValue =
      minimum + ((degrees - startDegrees) / sweepDegrees) * (maximum - minimum);
    return Math.round(rawValue / step) * step;
  };

  return (
    <div
      className={`flex flex-col items-center gap-1 ${className} ${isVisible ? "" : "invisible"} ${isEnabled ? "" : "pointer-events-none opacity-50"}`}
    >
      <svg
        ref={svgElement}
        viewBox="0 0 100 100"
        width={size}
        height={size}
        role="slider"
        aria-label={label}
        aria-valuemin={minimum}
        aria-valuemax={maximum}
        aria-valuenow={shownValue}
        className="touch-none select-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag(valueFromPointer(event));
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            drag(valueFromPointer(event));
          }
        }}
        onPointerUp={(event) => release(valueFromPointer(event))}
      >
        <path
          d={arcPath(center, 44, startDegrees, startDegrees + sweepDegrees)}
          className="fill-none stroke-default-200"
          strokeWidth={8}
          strokeLinecap="round"
        />
        {fraction > 0.002 && (
          <path
            d={arcPath(center, 44, startDegrees, valueDegrees)}
            className="fill-none stroke-primary"
            strokeWidth={8}
            strokeLinecap="round"
          />
        )}
        <circle
          cx={center}
          cy={center}
          r={32}
          className={`fill-content1 stroke-default-200 ${isDragging ? "drop-shadow-lg" : "drop-shadow"}`}
          strokeWidth={1}
        />
        <circle
          cx={knobPoint.x}
          cy={knobPoint.y}
          r={5}
          className="fill-white stroke-primary"
          strokeWidth={3}
        />
        <text
          x={center}
          y={center + 5}
          textAnchor="middle"
          className="fill-foreground text-[14px] font-semibold"
        >
          {formatValue
            ? formatValue(shownValue)
            : `${Math.round(fraction * 100)}%`}
        </text>
      </svg>
      {label && <span className="text-sm text-stone-500">{label}</span>}
    </div>
  );
}
