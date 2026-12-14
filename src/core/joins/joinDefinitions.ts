// A join is described once, with its kind, and then passed around as a value.
// Components and hooks take these objects instead of bare "33" strings, so the
// type of the join (digital / analog / serial) is checked by TypeScript.

export interface DigitalJoin {
  readonly kind: "digital";
  /** Join number as text ("33") or a contract / reserved name ("Csig.Control_Systems_Offline_fb") */
  readonly name: string;
}

export interface AnalogJoin {
  readonly kind: "analog";
  readonly name: string;
}

export interface SerialJoin {
  readonly kind: "serial";
  readonly name: string;
}

export type Join = DigitalJoin | AnalogJoin | SerialJoin;

/** The JavaScript value a join carries */
export type JoinValue<TJoin extends Join> = TJoin extends DigitalJoin
  ? boolean
  : TJoin extends AnalogJoin
    ? number
    : string;

/** CrComLib signal type names for each join kind */
export const crComLibSignalType = {
  digital: "boolean",
  analog: "number",
  serial: "string",
} as const;

export const defaultJoinValue = {
  digital: false,
  analog: 0,
  serial: "",
} as const;

export const digitalJoin = (numberOrName: number | string): DigitalJoin => ({
  kind: "digital",
  name: String(numberOrName),
});

export const analogJoin = (numberOrName: number | string): AnalogJoin => ({
  kind: "analog",
  name: String(numberOrName),
});

export const serialJoin = (numberOrName: number | string): SerialJoin => ({
  kind: "serial",
  name: String(numberOrName),
});

/** A block of consecutive digital joins, e.g. 18 source buttons starting at 101 */
export const digitalJoinRange = (range: {
  first: number;
  count: number;
}): DigitalJoin[] =>
  Array.from({ length: range.count }, (_, index) =>
    digitalJoin(range.first + index),
  );

export const analogJoinRange = (range: {
  first: number;
  count: number;
}): AnalogJoin[] =>
  Array.from({ length: range.count }, (_, index) =>
    analogJoin(range.first + index),
  );

export const serialJoinRange = (range: {
  first: number;
  count: number;
}): SerialJoin[] =>
  Array.from({ length: range.count }, (_, index) =>
    serialJoin(range.first + index),
  );

/** Readable label for logs and the dev console, e.g. "digital 33" */
export const describeJoin = (join: Join) => `${join.kind} ${join.name}`;

/**
 * Identity helper that keeps the exact types of a join map.
 * Lets a project spread the default map and override only what differs.
 */
export const defineJoinMap = <TJoinMap extends object>(
  joinMap: TJoinMap,
): TJoinMap => joinMap;
