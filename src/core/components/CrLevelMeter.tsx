import type { AnalogJoin } from "../joins";
import { useAnalogJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrLevelMeterProps extends Omit<
  JoinStateProps,
  "loadingJoin" | "enabledJoin"
> {
  join: AnalogJoin;
  maximum?: number;
  /** Number of LED segments. Default 16. */
  segments?: number;
  orientation?: "vertical" | "horizontal";
  /** At this fraction and above, the segments are yellow. Default 0.7. */
  warningFrom?: number;
  /** At this fraction and above, the segments are red. Default 0.9. */
  clipFrom?: number;
  className?: string;
}

/** LED-style audio level meter (it only shows the value) */
export function CrLevelMeter({
  join,
  maximum = 65535,
  segments = 16,
  orientation = "vertical",
  warningFrom = 0.7,
  clipFrom = 0.9,
  visibleJoin,
  className = "",
}: CrLevelMeterProps) {
  const level = useAnalogJoin(join).value / maximum;
  const { isVisible } = useJoinState({ visibleJoin });
  const isVertical = orientation === "vertical";

  return (
    <div
      role="meter"
      aria-valuenow={Math.round(level * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`flex gap-[3px] ${isVertical ? "flex-col-reverse" : "flex-row"} ${className} ${isVisible ? "" : "invisible"}`}
    >
      {Array.from({ length: segments }, (_, index) => {
        const segmentFraction = (index + 1) / segments;
        const isLit = level >= segmentFraction - 0.5 / segments;
        const color =
          segmentFraction > clipFrom
            ? "bg-danger"
            : segmentFraction > warningFrom
              ? "bg-warning"
              : "bg-success";
        return (
          <span
            key={index}
            className={`flex-1 rounded-sm transition-opacity duration-75 ${color} ${isLit ? "opacity-100" : "opacity-15"} ${isVertical ? "w-full" : "h-full"}`}
          />
        );
      })}
    </div>
  );
}
