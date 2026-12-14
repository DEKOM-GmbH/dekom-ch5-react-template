let shownPath = "";

/** Called by AnalogPageRouter whenever the page on screen changes */
export const rememberShownPath = (path: string) => {
  shownPath = path;
};

/** Path of the page on screen right now; window.dev and the smoke test read it */
export const readShownPath = () => shownPath;
