import { Slider, type SliderProps } from "@heroui/react";
import type { AnalogJoin } from "../joins";
import { useAnalogDrag } from "../joins/useAnalogDrag";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrSliderProps
  extends
    Omit<
      SliderProps,
      | "value"
      | "defaultValue"
      | "onChange"
      | "onChangeEnd"
      | "isDisabled"
      | "minValue"
      | "maxValue"
    >,
    Omit<JoinStateProps, "loadingJoin"> {
  /** The slider sends this analog value while you drag it */
  join: AnalogJoin;
  /** The slider shows this feedback when you do not drag it. Default: the same join. */
  feedbackJoin?: AnalogJoin;
  minimum?: number;
  /** Default 65535. This is the full analog range. */
  maximum?: number;
  /** The interval between values during a drag. Default 100 ms. */
  sendIntervalMs?: number;
}

const formatPercent = (value: number, minimum: number, maximum: number) =>
  `${Math.round(((value - minimum) / (maximum - minimum)) * 100)}%`;

/**
 * Analog slider. While your finger is on it, it shows its own value. It sends a value
 * one time in each `sendIntervalMs`, maximum. On release, it sends the last value and follows the feedback again.
 */
export function CrSlider({
  join,
  feedbackJoin,
  minimum = 0,
  maximum = 65535,
  sendIntervalMs = 100,
  visibleJoin,
  enabledJoin,
  className = "",
  ...sliderProps
}: CrSliderProps) {
  const { shownValue, drag, release } = useAnalogDrag({
    join,
    feedbackJoin,
    sendIntervalMs,
  });
  const { isVisible, isEnabled } = useJoinState({ visibleJoin, enabledJoin });

  return (
    <Slider
      size="lg"
      showTooltip
      {...sliderProps}
      className={`${className} ${isVisible ? "" : "invisible"}`}
      minValue={minimum}
      maxValue={maximum}
      isDisabled={!isEnabled}
      value={shownValue}
      getValue={(value) => formatPercent(Number(value), minimum, maximum)}
      getTooltipValue={(value) =>
        formatPercent(Number(value), minimum, maximum)
      }
      onChange={(value) => drag(Array.isArray(value) ? value[0] : value)}
      onChangeEnd={(value) => release(Array.isArray(value) ? value[0] : value)}
    />
  );
}
