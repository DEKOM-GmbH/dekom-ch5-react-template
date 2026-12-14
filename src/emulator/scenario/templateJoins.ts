// The joins the current template pages use, with readable names.
// Phase 2 replaces this with the project-wide join map.
export const templateJoins = {
  startPage: {
    visible: 50, // digital: router shows the start page
    systemOnButton: 201, // digital event + feedback
    systemStarting: 202, // digital: loading spinner on the button
    startupProgress: 201, // analog: progress bar 0..65535
  },
  navigation: {
    modePage: 51, // digital: router shows /main
    audioPage: 52, // digital: router shows /main/audio
    backButton: 204, // digital event
    shutdownButton: 100, // digital event (pulse from the shutdown dialog)
  },
  mainPage: {
    townhallMtr: 301, // digital event + feedback (also the settings button in the top bar)
    townhallDirectPresentation: 302, // digital event + feedback
  },
  audioPage: {
    level: 1, // analog: progress bar on the audio page
  },
  // Internal events used only by the emulator to finish delayed work
  emulatorInternal: {
    startupFinished: "emulator.startupFinished",
  },
} as const;
