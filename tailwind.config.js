import { heroui } from "@heroui/react";
import colors from "tailwindcss/colors";
import plugin from "tailwindcss/plugin";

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

// Dark mode: the stone scale is the panel's neutral color (page background,
// bars, secondary text). It reads from CSS variables that flip under .dark,
// so bg-stone-100 is a light page in light mode and a dark page in dark mode,
// and no page needs dark: classes. Anything that must stay dark in both modes
// (overlays, a mixing console) uses black or zinc instead.
const stoneShades = [
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "950",
];
const darkStoneShade = {
  50: "950",
  100: "900",
  200: "800",
  300: "700",
  400: "600",
  // Secondary text stays readable on the dark page
  500: "400",
  600: "400",
  700: "300",
  800: "200",
  900: "100",
  950: "50",
};
const hexToRgbChannels = (hex) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(" ");
const stoneVariables = (shadeFor) =>
  Object.fromEntries(
    stoneShades.map((shade) => [
      `--stone-${shade}`,
      hexToRgbChannels(colors.stone[shadeFor(shade)]),
    ]),
  );
const switchingStone = plugin(({ addBase }) =>
  addBase({
    ":root": stoneVariables((shade) => shade),
    ".dark": stoneVariables((shade) => darkStoneShade[shade]),
  }),
);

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
      width: fractions,
      height: fractions,
      colors: {
        stone: Object.fromEntries(
          stoneShades.map((shade) => [
            shade,
            `rgb(var(--stone-${shade}) / <alpha-value>)`,
          ]),
        ),
      },
    },
  },
  darkMode: "class",
  plugins: [
    switchingStone,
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
