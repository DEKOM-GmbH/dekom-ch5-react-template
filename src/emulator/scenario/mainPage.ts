import type { IEmulatorCue } from "@crestron/ch5-crcomlib";
import { onPress, selectOneDigital } from "../emulatorActions";
import { templateJoins } from "./templateJoins";

const { mainPage } = templateJoins;

const townhallModes = [
  mainPage.townhallMtr,
  mainPage.townhallDirectPresentation,
];

export const mainPageCues: IEmulatorCue[] = [
  // Townhall mode buttons are interlocked: one active at a time
  onPress(mainPage.townhallMtr, [
    selectOneDigital(mainPage.townhallMtr, townhallModes),
  ]),
  onPress(mainPage.townhallDirectPresentation, [
    selectOneDigital(mainPage.townhallDirectPresentation, townhallModes),
  ]),
];
