// Tailwind helpers that all DEKOM panel projects share. They are part of src/core.
// Thus, `npm run sync-core` keeps them up to date. tailwind.config.js only imports them.
import colors from "tailwindcss/colors";
import plugin from "tailwindcss/plugin";

// Fractions of the screen for touch panel layouts (for example w-3/8, h-7/8, w-5/16)
export const touchPanelFractions = Object.fromEntries(
  [8, 12, 16].flatMap((denominator) =>
    Array.from({ length: denominator - 1 }, (_, index) => {
      const numerator = index + 1;
      const percent = Number(((numerator / denominator) * 100).toFixed(3));
      return [`${numerator}/${denominator}`, `${percent}%`];
    }),
  ),
);

// The flat, light and bordered variants of HeroUI use shades such as primary-600.
// If the scale is not full, they use the default blue of HeroUI. Thus, each brand
// color gets the shades 50-900. They are mixed from its DEFAULT (500) with white and black.
export function brandColor(hex, foreground = "#ffffff") {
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

// Dark mode: the stone scale is the neutral color of the panel (page background,
// bars, secondary text). It reads from CSS variables that change to the reverse order under .dark.
// Thus, bg-stone-100 is a light page in light mode and a dark page in dark mode.
// No page needs dark: classes. For items that must stay dark in the two modes
// (overlays, a mixing console), use black or zinc.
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
  // Secondary text stays easy to read on the dark page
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
export const switchingStonePlugin = plugin(({ addBase }) =>
  addBase({
    ":root": stoneVariables((shade) => shade),
    ".dark": stoneVariables((shade) => darkStoneShade[shade]),
  }),
);

/** The stone scale as CSS variables, for theme.extend.colors.stone */
export const switchingStoneColors = Object.fromEntries(
  stoneShades.map((shade) => [
    shade,
    `rgb(var(--stone-${shade}) / <alpha-value>)`,
  ]),
);
