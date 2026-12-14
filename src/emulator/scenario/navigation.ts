import type { IEmulatorCue } from "@crestron/ch5-crcomlib";
import {
  onPress,
  rampAnalog,
  selectOneDigital,
  setDigital,
} from "../emulatorActions";
import { templateJoins } from "./templateJoins";

const { startPage, navigation, mainPage, audioPage } = templateJoins;

const allPages = [startPage.visible, navigation.modePage, navigation.audioPage];

export const navigationCues: IEmulatorCue[] = [
  // Bottom tabs
  onPress(navigation.modePage, [
    selectOneDigital(navigation.modePage, allPages),
  ]),
  onPress(navigation.audioPage, [
    selectOneDigital(navigation.audioPage, allPages),
    // Fake a level meter filling up when the audio page opens
    rampAnalog(audioPage.level, { from: 0, to: 45000, durationMs: 1500 }),
  ]),

  // "Zurück": back to the start page
  onPress(navigation.backButton, [
    selectOneDigital(startPage.visible, allPages),
  ]),

  // Shutdown confirmed in the top bar dialog: everything off, back to start
  onPress(navigation.shutdownButton, [
    selectOneDigital(startPage.visible, allPages),
    setDigital(mainPage.townhallMtr, false),
    setDigital(mainPage.townhallDirectPresentation, false),
  ]),
];
