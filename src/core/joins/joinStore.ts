// One shared store for all join feedback.
//
// - The first component that reads a join makes the single CrComLib subscription.
// - Every value from the processor is kept and all listeners are notified.
// - When the last listener goes away the subscription is closed, but the last
//   value is kept, so a page you come back to renders the right state at once.
// - Nothing is ever published to the processor on unmount.

import {
  crComLibSignalType,
  defaultJoinValue,
  type DigitalJoin,
  type Join,
  type JoinValue,
} from "./joinDefinitions";

interface JoinEntry {
  join: Join;
  value: boolean | number | string;
  hasValueFromProcessor: boolean;
  listeners: Set<() => void>;
  subscriptionId: string | undefined;
}

const joinEntries = new Map<string, JoinEntry>();

const joinKey = (join: Join) => `${join.kind}:${join.name}`;

function getOrCreateEntry(join: Join): JoinEntry {
  const key = joinKey(join);
  let entry = joinEntries.get(key);
  if (!entry) {
    entry = {
      join,
      value: defaultJoinValue[join.kind],
      hasValueFromProcessor: false,
      listeners: new Set(),
      subscriptionId: undefined,
    };
    joinEntries.set(key, entry);
  }
  return entry;
}

/** Last known value of a join (the default if nothing was received yet) */
export function readJoin<TJoin extends Join>(join: TJoin): JoinValue<TJoin> {
  const entry = joinEntries.get(joinKey(join));
  return (entry?.value ?? defaultJoinValue[join.kind]) as JoinValue<TJoin>;
}

/** Listen to a join; returns the function that stops listening */
export function listenToJoin(join: Join, listener: () => void): () => void {
  const entry = getOrCreateEntry(join);
  entry.listeners.add(listener);

  if (entry.subscriptionId === undefined) {
    entry.subscriptionId = window.CrComLib.subscribeState(
      crComLibSignalType[join.kind],
      join.name,
      (value: boolean | number | string) => {
        entry.value = value;
        entry.hasValueFromProcessor = true;
        for (const notify of entry.listeners) notify();
      },
    );
  }

  return () => {
    entry.listeners.delete(listener);
    if (entry.listeners.size === 0 && entry.subscriptionId !== undefined) {
      window.CrComLib.unsubscribeState(
        crComLibSignalType[join.kind],
        join.name,
        entry.subscriptionId,
      );
      entry.subscriptionId = undefined;
    }
  };
}

/** Send a value to the processor */
export function sendJoinValue<TJoin extends Join>(
  join: TJoin,
  value: JoinValue<TJoin>,
) {
  window.CrComLib.publishEvent(crComLibSignalType[join.kind], join.name, value);
}

/** Fire-and-forget helpers for code outside components (event handlers, timers) */
export const sendJoin = {
  set: sendJoinValue,
  setHigh: (join: DigitalJoin) => sendJoinValue(join, true),
  setLow: (join: DigitalJoin) => sendJoinValue(join, false),
  pulse: (join: DigitalJoin) => {
    sendJoinValue(join, true);
    sendJoinValue(join, false);
  },
};

/** Snapshot for the dev console: every join the UI has touched and its value */
export function listKnownJoins() {
  return [...joinEntries.values()].map((entry) => ({
    join: `${entry.join.kind} ${entry.join.name}`,
    value: entry.value,
    listeners: entry.listeners.size,
    receivedFromProcessor: entry.hasValueFromProcessor,
  }));
}

/** Only for tests: forget every entry */
export function resetJoinStoreForTests() {
  joinEntries.clear();
}
