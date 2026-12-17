// Readable builders for CrComLib emulator actions and cues.
// Each builder returns plain IEmulatorAction / IEmulatorCue objects. Thus, a scenario
// is a description of the processor program, not a large block of JSON.
import type {
  IEmulatorAction,
  IEmulatorCue,
  TScenarioOnStart,
} from "@crestron/ch5-crcomlib";
import type { Join } from "../joins";

/** A join from the join map, or a bare number / name for signals that only the emulator uses */
export type JoinName = Join | string | number;

const asJoinName = (join: JoinName) =>
  typeof join === "object" ? join.name : String(join);

// ---- Actions: the changes that the "processor" makes to its feedback states ----

export const setDigital = (
  join: JoinName,
  value: boolean,
): IEmulatorAction => ({
  type: "boolean",
  state: asJoinName(join),
  logic: "set",
  value,
});

export const toggleDigital = (join: JoinName): IEmulatorAction => ({
  type: "boolean",
  state: asJoinName(join),
  logic: "toggle",
});

export const pulseDigital = (join: JoinName): IEmulatorAction => ({
  type: "boolean",
  state: asJoinName(join),
  logic: "pulse",
});

/** Feedback follows the pressed value: high while pressed, low on release. */
export const followDigital = (join: JoinName): IEmulatorAction => ({
  type: "boolean",
  state: asJoinName(join),
  logic: "link",
});

export const setAnalog = (join: JoinName, value: number): IEmulatorAction => ({
  type: "number",
  state: asJoinName(join),
  logic: "set",
  value,
});

/** Feedback follows the sent value (for example, slider position = volume feedback). */
export const followAnalog = (join: JoinName): IEmulatorAction => ({
  type: "number",
  state: asJoinName(join),
  logic: "link",
});

/** Copies the value of the trigger event into a different feedback (use it in onAnalogChange). */
export const followAnalogInto = (targetJoin: JoinName): IEmulatorAction => ({
  type: "number",
  state: asJoinName(targetJoin),
  logic: "link",
});

export const increaseAnalog = (
  join: JoinName,
  step: number,
): IEmulatorAction => ({
  type: "number",
  state: asJoinName(join),
  logic: "increment",
  offset: step,
});

export const decreaseAnalog = (
  join: JoinName,
  step: number,
): IEmulatorAction => ({
  type: "number",
  state: asJoinName(join),
  logic: "decrement",
  offset: step,
});

/**
 * Moves an analog feedback from one value to a different value over time, as a ramp
 * on the processor does. It uses delayed "rcb" actions, one for each step.
 */
export const rampAnalog = (
  join: JoinName,
  options: { from: number; to: number; durationMs: number; steps?: number },
): IEmulatorAction[] => {
  const { from, to, durationMs, steps = 20 } = options;
  return Array.from({ length: steps + 1 }, (_, stepIndex) => ({
    type: "number" as const,
    state: asJoinName(join),
    logic: "rcb" as const,
    value: Math.round(from + ((to - from) * stepIndex) / steps),
    time: Math.round((durationMs * stepIndex) / steps),
  }));
};

export const setSerial = (join: JoinName, value: string): IEmulatorAction => ({
  type: "string",
  state: asJoinName(join),
  logic: "set",
  value,
});

/** Feedback follows the sent text (for example, a text input). */
export const followSerial = (join: JoinName): IEmulatorAction => ({
  type: "string",
  state: asJoinName(join),
  logic: "link",
});

/** Only one of the joins is high. The other joins are low (for example, source select, page tabs). */
export const selectOneDigital = (
  activeJoin: JoinName,
  allJoins: JoinName[],
): IEmulatorAction[] =>
  allJoins.map((join) =>
    setDigital(join, asJoinName(join) === asJoinName(activeJoin)),
  );

// ---- Cues: the button presses or values that start the actions ----

/** Runs the actions when you push the button (the digital event goes high). */
export const onPress = (
  join: JoinName,
  actions: (IEmulatorAction | IEmulatorAction[])[],
): IEmulatorCue => ({
  type: "boolean",
  event: asJoinName(join),
  trigger: true,
  actions: actions.flat(),
});

/** Runs the actions on each press and release (use it with followDigital). */
export const onPressAndRelease = (
  join: JoinName,
  actions: (IEmulatorAction | IEmulatorAction[])[],
): IEmulatorCue => ({
  type: "boolean",
  event: asJoinName(join),
  trigger: "&change",
  actions: actions.flat(),
});

/** Runs the actions each time an analog event changes (sliders). */
export const onAnalogChange = (
  join: JoinName,
  actions: (IEmulatorAction | IEmulatorAction[])[],
): IEmulatorCue => ({
  type: "number",
  event: asJoinName(join),
  trigger: "&change",
  actions: actions.flat(),
});

/** Runs the actions each time a serial event changes (text inputs). */
export const onSerialChange = (
  join: JoinName,
  actions: (IEmulatorAction | IEmulatorAction[])[],
): IEmulatorCue => ({
  type: "string",
  event: asJoinName(join),
  trigger: "&change",
  actions: actions.flat(),
});

// ---- Start values: the processor state immediately after boot ----

export const startDigital = (
  join: JoinName,
  value: boolean,
): TScenarioOnStart => ({ type: "boolean", state: asJoinName(join), value });

export const startAnalog = (
  join: JoinName,
  value: number,
): TScenarioOnStart => ({ type: "number", state: asJoinName(join), value });

export const startSerial = (
  join: JoinName,
  value: string,
): TScenarioOnStart => ({ type: "string", state: asJoinName(join), value });
