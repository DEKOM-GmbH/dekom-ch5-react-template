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

// HeroUI's flat, light and bordered variants use shades like primary-600.
// Without a full scale they fall back to HeroUI's default blue, so every brand
// color gets 50-900 mixed from its DEFAULT (500) towards white and black.
function brandColor(hex, foreground = "#ffffff") {
  const channels = [1, 3, 5].map((start) =>
    parseInt(hex.slice(start, start + 2), 16),
  );
  const mix = (target, amount) =>
    "#" +
    channels
      .map((channel) =>
        Math.round(channel + (target - channel) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  return {
    50: mix(255, 0.9),
    100: mix(255, 0.8),
    200: mix(255, 0.6),
    300: mix(255, 0.4),
    400: mix(255, 0.2),
    500: hex,
    600: mix(0, 0.15),
    700: mix(0, 0.3),
    800: mix(0, 0.45),
    900: mix(0, 0.6),
    DEFAULT: hex,
    foreground,
  };
}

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
            primary: brandColor("#c44700"),
            secondary: brandColor("#009999"),
            danger: brandColor("#d4021d"),
          },
        },
      },
    }),
  ],
};
