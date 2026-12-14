import type { IEmulatorScenario } from "@crestron/ch5-crcomlib";
import type { DelayedEvent } from "../delayedEvents";
import { startAnalog, startDigital } from "../emulatorActions";
import { mainPageCues } from "./mainPage";
import { navigationCues } from "./navigation";
import { startPageCues, startPageDelayedEvents } from "./startPage";
import { templateJoins } from "./templateJoins";

const { startPage, navigation, audioPage } = templateJoins;

export const emulatorScenario: IEmulatorScenario = {
  // Processor state right after boot: start page visible, nothing running
  onStart: [
    startDigital(startPage.visible, true),
    startDigital(navigation.modePage, false),
    startDigital(navigation.audioPage, false),
    startDigital(startPage.systemStarting, false),
    startAnalog(startPage.startupProgress, 0),
    startAnalog(audioPage.level, 0),
  ],
  cues: [...startPageCues, ...navigationCues, ...mainPageCues],
};

export const emulatorDelayedEvents: DelayedEvent[] = [
  ...startPageDelayedEvents,
];
