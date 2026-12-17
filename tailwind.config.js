import { heroui } from "@heroui/react";
import colors from "tailwindcss/colors";
import {
  brandColor,
  switchingStoneColors,
  switchingStonePlugin,
  touchPanelFractions,
} from "./src/core/theme/tailwindTheme.js";

// Per project: change the brand colors here (used by the light and the dark theme)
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
    // HeroUI 2.8 nests its theme package; this is the same path the live projects use
    "./node_modules/@heroui/react/node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Fractions of the screen for panel layouts (w-3/8, h-7/8, w-5/16)
      width: touchPanelFractions,
      height: touchPanelFractions,
      // Neutral scale that flips in dark mode (see src/core/theme/tailwindTheme.js)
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
        // Used when the panel is switched to dark (config.ts → ui.theme, or the top bar toggle)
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
