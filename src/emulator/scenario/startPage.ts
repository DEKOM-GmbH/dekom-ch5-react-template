import type { IEmulatorCue } from "@crestron/ch5-crcomlib";
import type { DelayedEvent } from "../delayedEvents";
import {
  onPress,
  rampAnalog,
  selectOneDigital,
  setAnalog,
  setDigital,
} from "../emulatorActions";
import { templateJoins } from "./templateJoins";

const { startPage, navigation, emulatorInternal } = templateJoins;
const startupDurationMs = 3000;

const allPages = [startPage.visible, navigation.modePage, navigation.audioPage];

export const startPageCues: IEmulatorCue[] = [
  // "System einschalten": spinner on, progress bar runs for 3 seconds
  onPress(startPage.systemOnButton, [
    setDigital(startPage.systemStarting, true),
    rampAnalog(startPage.startupProgress, {
      from: 0,
      to: 65535,
      durationMs: startupDurationMs,
    }),
  ]),

  // After the start-up delay: spinner off, progress reset, show the main page
  onPress(emulatorInternal.startupFinished, [
    setDigital(startPage.systemStarting, false),
    setAnalog(startPage.startupProgress, 0),
    selectOneDigital(navigation.modePage, allPages),
  ]),
];

export const startPageDelayedEvents: DelayedEvent[] = [
  {
    whenDigitalStateTurnsOn: String(startPage.systemStarting),
    delayMs: startupDurationMs + 300,
    thenPulseEvent: emulatorInternal.startupFinished,
  },
];
