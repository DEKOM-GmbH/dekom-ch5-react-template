import type { SerialJoin } from "../joins";
import { useSerialJoin } from "../joins/useJoins";
import { useJoinState, type JoinStateProps } from "../joins/useJoinState";

export interface CrSerialTextProps extends Omit<
  JoinStateProps,
  "loadingJoin" | "enabledJoin"
> {
  join: SerialJoin;
  /** The component shows this text until the processor sends a text */
  fallback?: string;
  className?: string;
}

/** Text from a serial join: room name, source name, status lines */
export function CrSerialText({
  join,
  fallback = "",
  visibleJoin,
  className = "",
}: CrSerialTextProps) {
  const text = useSerialJoin(join).value;
  const { isVisible } = useJoinState({ visibleJoin });

  return (
    <span className={`${className} ${isVisible ? "" : "invisible"}`}>
      {text || fallback}
    </span>
  );
}
