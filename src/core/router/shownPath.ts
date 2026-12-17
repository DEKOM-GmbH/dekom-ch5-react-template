let shownPath = "";

/** AnalogPageRouter calls this function each time the page on the screen changes */
export const rememberShownPath = (path: string) => {
  shownPath = path;
};

/** The path of the page on the screen now. window.dev and the smoke test read it. */
export const readShownPath = () => shownPath;
