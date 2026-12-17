import { useCallback, useMemo, useSyncExternalStore } from "react";
import type {
  AnalogJoin,
  DigitalJoin,
  Join,
  JoinValue,
  SerialJoin,
} from "./joinDefinitions";
import { defaultJoinValue } from "./joinDefinitions";
import { listenToJoin, readJoin, sendJoinValue } from "./joinStore";

const doNothing = () => {};
const listenToNothing = () => doNothing;

/**
 * Reads a join from the shared store. Renders again when the join changes.
 * An undefined join is permitted (optional props). Then the hook returns the default value.
 */
function useJoinValue<TJoin extends Join>(
  join: TJoin | undefined,
): JoinValue<TJoin> {
  const kind = join?.kind;
  const name = join?.name;

  // Memoized on kind + name. Thus, a new join object with the same number
  // does not subscribe again on each render.
  const listen = useCallback(
    (notify: () => void) =>
      kind && name !== undefined
        ? listenToJoin({ kind, name } as Join, notify)
        : listenToNothing(),
    [kind, name],
  );

  const read = useCallback(
    () =>
      (kind && name !== undefined
        ? readJoin({ kind, name } as Join)
        : false) as JoinValue<TJoin>,
    [kind, name],
  );

  return useSyncExternalStore(listen, read, read);
}

export interface DigitalJoinControls {
  /** Feedback from the processor */
  value: boolean;
  set: (value: boolean) => void;
  setHigh: () => void;
  setLow: () => void;
  /** High and then low, as a short button press does */
  pulse: () => void;
}

export interface AnalogJoinControls {
  value: number;
  set: (value: number) => void;
}

export interface SerialJoinControls {
  value: string;
  set: (value: string) => void;
}

export function useDigitalJoin(
  join: DigitalJoin | undefined,
): DigitalJoinControls {
  const value = useJoinValue(join);
  const name = join?.name;
  const controls = useMemo(() => {
    const set = (nextValue: boolean) => {
      if (name !== undefined) {
        sendJoinValue({ kind: "digital", name }, nextValue);
      }
    };
    return {
      set,
      setHigh: () => set(true),
      setLow: () => set(false),
      pulse: () => {
        set(true);
        set(false);
      },
    };
  }, [name]);
  return { value: join ? value : defaultJoinValue.digital, ...controls };
}

export function useAnalogJoin(
  join: AnalogJoin | undefined,
): AnalogJoinControls {
  const value = useJoinValue(join);
  const name = join?.name;
  const set = useCallback(
    (nextValue: number) => {
      if (name !== undefined) {
        sendJoinValue({ kind: "analog", name }, Math.round(nextValue));
      }
    },
    [name],
  );
  return { value: join ? value : defaultJoinValue.analog, set };
}

export function useSerialJoin(
  join: SerialJoin | undefined,
): SerialJoinControls {
  const value = useJoinValue(join);
  const name = join?.name;
  const set = useCallback(
    (nextValue: string) => {
      if (name !== undefined) {
        sendJoinValue({ kind: "serial", name }, nextValue);
      }
    },
    [name],
  );
  return { value: join ? value : defaultJoinValue.serial, set };
}

/**
 * Feedback of a full list of digital joins at the same time, for example "is a source selected?".
 * It is one hook call for all lengths of the list. Thus, it is safe with join ranges.
 */
export function useDigitalJoinValues(joins: DigitalJoin[]): boolean[] {
  const names = joins.map((join) => join.name).join("|");

  const listen = useCallback(
    (notify: () => void) => {
      const stopListening = names
        .split("|")
        .map((name) => listenToJoin({ kind: "digital", name }, notify));
      return () => stopListening.forEach((stop) => stop());
    },
    [names],
  );

  // A string snapshot ("1010") stays the same between renders if no value changed
  const read = useCallback(
    () =>
      names
        .split("|")
        .map((name) => (readJoin({ kind: "digital", name }) ? "1" : "0"))
        .join(""),
    [names],
  );

  const snapshot = useSyncExternalStore(listen, read, read);
  return useMemo(() => [...snapshot].map((bit) => bit === "1"), [snapshot]);
}
