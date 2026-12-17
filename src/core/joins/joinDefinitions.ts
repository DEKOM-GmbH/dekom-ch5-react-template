// You describe a join one time, with its kind. Then you use it as a value.
// Components and hooks use these objects, not bare "33" strings. Thus,
// TypeScript checks the type of the join (digital / analog / serial).

export interface DigitalJoin {
  readonly kind: "digital";
  /** The join number as text ("33"), or a contract / reserved name ("Csig.Control_Systems_Offline_fb") */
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

/** The JavaScript value of a join */
export type JoinValue<TJoin extends Join> = TJoin extends DigitalJoin
  ? boolean
  : TJoin extends AnalogJoin
    ? number
    : string;

/** The CrComLib signal type name for each join kind */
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

/** A block of consecutive digital joins, for example 18 source buttons that start at 101 */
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

/** A readable label for logs and the dev console, for example "digital 33" */
export const describeJoin = (join: Join) => `${join.kind} ${join.name}`;

/**
 * Identity helper. It keeps the exact types of a join map.
 * With it, a project can spread the default map and override only the joins that are different.
 */
export const defineJoinMap = <TJoinMap extends object>(
  joinMap: TJoinMap,
): TJoinMap => joinMap;
