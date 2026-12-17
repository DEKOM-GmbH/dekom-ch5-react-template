import { heroui } from "@heroui/react";
import colors from "tailwindcss/colors";
import {
  brandColor,
  switchingStoneColors,
  switchingStonePlugin,
  touchPanelFractions,
} from "./src/core/theme/tailwindTheme.js";

// For each project: change the brand colors here. The light theme and the dark theme use them.
const brandColors = {
  primary: brandColor("#c44700"),
  secondary: brandColor("#009999"),
  danger: brandColor("#d4021d"),
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    // HeroUI 2.8 has its theme package in a nested folder. The live projects use the same path.
    "./node_modules/@heroui/react/node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Fractions of the screen for panel layouts (w-3/8, h-7/8, w-5/16)
      width: touchPanelFractions,
      height: touchPanelFractions,
      // Neutral scale that changes to the reverse order in dark mode (see src/core/theme/tailwindTheme.js)
      colors: { stone: switchingStoneColors },
    },
  },
  darkMode: "class",
  plugins: [
    switchingStonePlugin,
    heroui({
      themes: {
        light: {
          colors: {
            background: { DEFAULT: colors.stone[300] },
            default: { DEFAULT: colors.stone[200] },
            ...brandColors,
          },
        },
        // The panel uses these colors in dark mode (config.ts → ui.theme, or the switch in the top bar)
        dark: {
          colors: {
            background: { DEFAULT: colors.stone[950] },
            default: { DEFAULT: colors.stone[700] },
            ...brandColors,
          },
        },
      },
    }),
  ],
};
