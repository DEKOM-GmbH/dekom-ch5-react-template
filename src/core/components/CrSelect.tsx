import { Select, SelectItem, type SelectProps } from "@heroui/react";
import type { AnalogJoin } from "../joins";
import { useAnalogJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrSelectOption {
  /** The analog value that the select sends when you choose this option. The feedback must have the same value. */
  value: number;
  label: string;
}

export interface CrSelectProps
  extends
    Omit<
      SelectProps,
      "children" | "selectedKeys" | "onSelectionChange" | "isDisabled" | "items"
    >,
    Omit<JoinStateProps, "loadingJoin"> {
  /** Sends the value of the option that you choose */
  join: AnalogJoin;
  feedbackJoin?: AnalogJoin;
  options: CrSelectOption[];
}

/** Dropdown for one analog join: input select, scene, layout, language */
export function CrSelect({
  join,
  feedbackJoin,
  options,
  visibleJoin,
  enabledJoin,
  className = "",
  ...selectProps
}: CrSelectProps) {
  const output = useAnalogJoin(join);
  const feedback = useAnalogJoin(feedbackJoin ?? join);
  const { isVisible, isEnabled } = useJoinState({ visibleJoin, enabledJoin });
  const selectedOption = options.find(
    (option) => option.value === feedback.value,
  );

  return (
    <Select
      size="lg"
      {...selectProps}
      className={`${className} ${isVisible ? "" : "invisible"}`}
      isDisabled={!isEnabled}
      selectedKeys={selectedOption ? [String(selectedOption.value)] : []}
      onSelectionChange={(selection) => {
        const chosenKey = [...selection][0];
        if (chosenKey !== undefined) output.set(Number(chosenKey));
      }}
    >
      {options.map((option) => (
        <SelectItem key={String(option.value)}>{option.label}</SelectItem>
      ))}
    </Select>
  );
}
