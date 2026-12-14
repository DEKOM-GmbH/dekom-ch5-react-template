import { heroui } from "@heroui/react";
import colors from "tailwindcss/colors";

// Fractions of the screen used for touch panel layouts (e.g. w-3/8, h-7/8, w-5/16)
const fractions = Object.fromEntries(
  [8, 12, 16].flatMap((denominator) =>
    Array.from({ length: denominator - 1 }, (_, index) => {
      const numerator = index + 1;
      const percent = Number(((numerator / denominator) * 100).toFixed(3));
      return [`${numerator}/${denominator}`, `${percent}%`];
    }),
  ),
);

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
      width: fractions,
      height: fractions,
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      themes: {
        // Per project: change the brand colors here
        light: {
          colors: {
            background: { DEFAULT: colors.stone[300] },
            default: { DEFAULT: colors.stone[200] },
            primary: { DEFAULT: "#c44700", foreground: "#ffffff" },
            secondary: { DEFAULT: "#009999", foreground: "#ffffff" },
            danger: { DEFAULT: "#d4021d", foreground: "#ffffff" },
          },
        },
      },
    }),
  ],
};
