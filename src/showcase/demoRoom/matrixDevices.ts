// Inputs and outputs of the demo room's matrices, shared by the admin pages and
// the emulator. In a project these names usually come from the processor (serials).

export const videoInputs = [
  "Laptop HDMI",
  "ClickShare",
  "Raum-PC",
  "Media-Player",
  "Doku-Kamera",
  "Kamera vorne",
  "Aus",
];

export const videoOutputs = [
  { name: "LED-Wand", zone: "Raum" },
  { name: "Display links", zone: "Tisch" },
  { name: "Display rechts", zone: "Tisch" },
  { name: "Teams Inhalt", zone: "Videokonferenz" },
  { name: "Aufzeichnung", zone: "Recorder" },
];

/** Start routing: input index per video output */
export const videoStartRouting = [0, 0, 1, 0, 5];

export const audioInputs = [
  "Decke",
  "Funk 1",
  "Funk 2",
  "Pult",
  "Laptop HDMI",
  "Teams Gegenstelle",
  "Bluetooth",
];

export const audioOutputs = [
  "Lautsprecher Raum",
  "Teams",
  "Aufzeichnung",
  "Höranlage",
];

/** Start routing: which inputs feed each audio output */
export const audioStartRouting = [
  [4, 5, 6],
  [0, 1, 2, 3, 4],
  [0, 1, 2, 3, 4, 5],
  [0, 1, 2, 3, 4, 5, 6],
];
