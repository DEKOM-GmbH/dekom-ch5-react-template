import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analogJoin, digitalJoin, serialJoin } from "./joinDefinitions";
import {
  listenToJoin,
  listKnownJoins,
  readJoin,
  resetJoinStoreForTests,
  sendJoin,
} from "./joinStore";

/** Minimal replacement for CrComLib: it keeps the subscriptions and records the published events */
function createFakeCrComLib() {
  let nextSubscriptionId = 1;
  const subscriptions = new Map<
    string,
    { signalType: string; name: string; callback: (value: unknown) => void }
  >();
  const publishedEvents: {
    signalType: string;
    name: string;
    value: unknown;
  }[] = [];

  return {
    subscriptions,
    publishedEvents,
    subscribeState(
      signalType: string,
      name: string,
      callback: (value: unknown) => void,
    ) {
      const subscriptionId = `subscription-${nextSubscriptionId++}`;
      subscriptions.set(subscriptionId, { signalType, name, callback });
      return subscriptionId;
    },
    unsubscribeState(
      _signalType: string,
      _name: string,
      subscriptionId: string,
    ) {
      subscriptions.delete(subscriptionId);
    },
    publishEvent(signalType: string, name: string, value: unknown) {
      publishedEvents.push({ signalType, name, value });
    },
    /** Simulates a value from the processor */
    sendFromProcessor(signalType: string, name: string, value: unknown) {
      for (const subscription of subscriptions.values()) {
        if (
          subscription.signalType === signalType &&
          subscription.name === name
        ) {
          subscription.callback(value);
        }
      }
    },
  };
}

let fakeCrComLib: ReturnType<typeof createFakeCrComLib>;

beforeEach(() => {
  fakeCrComLib = createFakeCrComLib();
  vi.stubGlobal("window", { CrComLib: fakeCrComLib });
  resetJoinStoreForTests();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("join store", () => {
  it("returns the default value before the processor sent anything", () => {
    expect(readJoin(digitalJoin(1))).toBe(false);
    expect(readJoin(analogJoin(1))).toBe(0);
    expect(readJoin(serialJoin(1))).toBe("");
  });

  it("makes one CrComLib subscription per join, however many listeners", () => {
    const join = digitalJoin(33);
    const stopFirst = listenToJoin(join, () => {});
    const stopSecond = listenToJoin(digitalJoin(33), () => {});

    expect(fakeCrComLib.subscriptions.size).toBe(1);
    stopFirst();
    expect(fakeCrComLib.subscriptions.size).toBe(1);
    stopSecond();
    expect(fakeCrComLib.subscriptions.size).toBe(0);
  });

  it("keeps digital, analog and serial joins with the same number apart", () => {
    listenToJoin(digitalJoin(5), () => {});
    listenToJoin(analogJoin(5), () => {});
    listenToJoin(serialJoin(5), () => {});

    fakeCrComLib.sendFromProcessor("number", "5", 1234);

    expect(fakeCrComLib.subscriptions.size).toBe(3);
    expect(readJoin(analogJoin(5))).toBe(1234);
    expect(readJoin(digitalJoin(5))).toBe(false);
    expect(readJoin(serialJoin(5))).toBe("");
  });

  it("notifies every listener and keeps the value after the last one leaves", () => {
    const join = serialJoin(1);
    const firstListener = vi.fn();
    const secondListener = vi.fn();
    const stopFirst = listenToJoin(join, firstListener);
    const stopSecond = listenToJoin(join, secondListener);

    fakeCrComLib.sendFromProcessor("string", "1", "Raum 4.12");

    expect(firstListener).toHaveBeenCalledTimes(1);
    expect(secondListener).toHaveBeenCalledTimes(1);
    stopFirst();
    stopSecond();
    expect(readJoin(join)).toBe("Raum 4.12");
  });

  it("never publishes anything when listeners go away", () => {
    const stopListening = listenToJoin(digitalJoin(7), () => {});
    stopListening();
    expect(fakeCrComLib.publishedEvents).toEqual([]);
  });

  it("pulses a digital join high then low", () => {
    sendJoin.pulse(digitalJoin(11));
    expect(fakeCrComLib.publishedEvents).toEqual([
      { signalType: "boolean", name: "11", value: true },
      { signalType: "boolean", name: "11", value: false },
    ]);
  });

  it("sends analog and serial values with the right signal type", () => {
    sendJoin.set(analogJoin(21), 32768);
    sendJoin.set(serialJoin(2), "Hallo");
    expect(fakeCrComLib.publishedEvents).toEqual([
      { signalType: "number", name: "21", value: 32768 },
      { signalType: "string", name: "2", value: "Hallo" },
    ]);
  });

  it("lists the joins the UI has touched", () => {
    listenToJoin(digitalJoin("Csig.Control_Systems_Offline_fb"), () => {});
    fakeCrComLib.sendFromProcessor(
      "boolean",
      "Csig.Control_Systems_Offline_fb",
      true,
    );
    expect(listKnownJoins()).toEqual([
      {
        join: "digital Csig.Control_Systems_Offline_fb",
        value: true,
        listeners: 1,
        receivedFromProcessor: true,
      },
    ]);
  });
});
