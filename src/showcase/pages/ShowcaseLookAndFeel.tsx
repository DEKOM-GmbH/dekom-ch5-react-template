import { Button, Slider, Spinner } from "@heroui/react";
import { useState, type ReactNode } from "react";
import { projectConfig } from "../../config";
import { useTheme } from "../../core/theme";
import { ShowcasePage, ShowcaseSection } from "../components/ShowcaseSection";
import {
  EqualizerIcon,
  LiveDot,
  TypingDots,
} from "../components/StatusAnimations";

// Approximate brand colors of past jobs. Put the real values in tailwind.config.js.
const brandPresets = [
  { name: "DEKOM", primary: "#c44700", secondary: "#009999" },
  { name: "PwC", primary: "#d04a02", secondary: "#eb8c00" },
  { name: "Sparkasse", primary: "#e30613", secondary: "#4d4d4d" },
  { name: "Medizin", primary: "#ec6602", secondary: "#009a93" },
  { name: "Justiz", primary: "#1f4e8c", secondary: "#8c7a3d" },
];

/** HeroUI keeps colors as "h s% l%" in CSS variables */
function hexToHeroUiHsl(hex: string) {
  const red = parseInt(hex.slice(1, 3), 16) / 255;
  const green = parseInt(hex.slice(3, 5), 16) / 255;
  const blue = parseInt(hex.slice(5, 7), 16) / 255;
  const maximum = Math.max(red, green, blue);
  const minimum = Math.min(red, green, blue);
  const lightness = (maximum + minimum) / 2;
  const delta = maximum - minimum;
  let hue = 0;
  let saturation = 0;
  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (maximum === red) hue = ((green - blue) / delta) % 6;
    else if (maximum === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue = Math.round(hue * 60 + 360) % 360;
  }
  return `${hue} ${(saturation * 100).toFixed(1)}% ${(lightness * 100).toFixed(1)}%`;
}

/** The same shade mix as brandColor() in tailwind.config.js */
function mixHex(hex: string, target: number, amount: number) {
  return (
    "#" +
    [1, 3, 5]
      .map((start) => {
        const channel = parseInt(hex.slice(start, start + 2), 16);
        return Math.round(channel + (target - channel) * amount)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}

const shadeMixes: Record<string, [number, number]> = {
  "50": [255, 0.9],
  "100": [255, 0.8],
  "200": [255, 0.6],
  "300": [255, 0.4],
  "400": [255, 0.2],
  "500": [0, 0],
  "600": [0, 0.15],
  "700": [0, 0.3],
  "800": [0, 0.45],
  "900": [0, 0.6],
};

function applyColor(name: "primary" | "secondary", hex: string) {
  const root = document.documentElement.style;
  root.setProperty(`--heroui-${name}`, hexToHeroUiHsl(hex));
  for (const [shade, [target, amount]] of Object.entries(shadeMixes)) {
    root.setProperty(
      `--heroui-${name}-${shade}`,
      hexToHeroUiHsl(mixHex(hex, target, amount)),
    );
  }
}

function applyBrand(preset: (typeof brandPresets)[number]) {
  applyColor("primary", preset.primary);
  applyColor("secondary", preset.secondary);
}

function AnimationTile({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-28 flex-col items-center justify-center gap-3 rounded-xl bg-default-100">
      {children}
      <span className="text-sm font-medium text-stone-500">{label}</span>
    </div>
  );
}

/** Light / dark: the same switch as in the top bar, and the location of the default */
function ThemeSection() {
  const { theme, setTheme } = useTheme();

  return (
    <ShowcaseSection
      title="Hell und dunkel"
      description="Jedes Panel merkt sich sein Design. Die Seiten brauchen keine dark:-Klassen: die Stone-Farben und HeroUI drehen von selbst mit."
      code={`// src/config.ts
ui: { theme: "light", showThemeToggle: true }`}
      bodyClassName="flex-row gap-4"
    >
      {(["light", "dark"] as const).map((option) => (
        <Button
          key={option}
          size="lg"
          className="h-16 flex-1"
          color={theme === option ? "primary" : "default"}
          onPress={() => setTheme(option)}
        >
          {option === "light" ? "Hell" : "Dunkel"}
        </Button>
      ))}
    </ShowcaseSection>
  );
}

export default function ShowcaseLookAndFeel() {
  const [brandName, setBrandName] = useState("DEKOM");
  const [rootFontSize, setRootFontSize] = useState(
    projectConfig.ui.rootFontSize,
  );

  return (
    <ShowcasePage
      title="Look & Feel"
      intro="Markenfarben und Skalierung live ausprobieren. Für ein Projekt gehören die Werte in tailwind.config.js und config.ts."
    >
      <ShowcaseSection
        title="Markenfarben"
        className="col-span-2"
        description="Wechselt primary und secondary der ganzen Oberfläche. Ungefähre Farben vergangener Projekte."
        code={`// tailwind.config.js
heroui({ themes: { light: { colors: {
  primary: { DEFAULT: "#c44700", foreground: "#ffffff" },
  secondary: { DEFAULT: "#009999", foreground: "#ffffff" },
} } } })`}
      >
        <div className="grid grid-cols-5 gap-3">
          {brandPresets.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => {
                applyBrand(preset);
                setBrandName(preset.name);
              }}
              className={`flex flex-col overflow-hidden rounded-xl border-2 text-left ${brandName === preset.name ? "border-foreground" : "border-transparent"}`}
            >
              <span className="h-12" style={{ background: preset.primary }} />
              <span className="h-5" style={{ background: preset.secondary }} />
              <span className="truncate bg-content1 px-2 py-1 text-sm font-medium">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <Button color="primary">Primary</Button>
          <Button color="secondary">Secondary</Button>
          <Button color="primary" variant="bordered">
            Bordered
          </Button>
          <Button color="secondary" variant="flat">
            Flat
          </Button>
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Skalierung"
        description="Die Root-Schriftgröße skaliert alles, was in rem gebaut ist. 16 px für XPanel am Desktop, 20 px für 10-Zoll-Panels."
        code={`// src/config.ts
ui: { rootFontSize: 20 }`}
      >
        <Slider
          label="Root-Schriftgröße"
          minValue={14}
          maxValue={24}
          step={1}
          value={rootFontSize}
          getValue={(value) => `${value} px`}
          onChange={(value) => {
            const size = Array.isArray(value) ? value[0] : value;
            setRootFontSize(size);
            document.documentElement.style.fontSize = `${size}px`;
          }}
        />
        <p className="text-stone-500">
          Bildschirm: {window.innerWidth} × {window.innerHeight} px
        </p>
      </ShowcaseSection>

      <ThemeSection />

      <ShowcaseSection
        title="Animierte Zustände"
        description="Zeigen, dass gerade etwas passiert: Audio läuft, Verbindung wird aufgebaut, Aufnahme ist live. Reines CSS, läuft auch auf älteren Panels."
        code={`<EqualizerIcon className="text-success" />
<TypingDots className="text-stone-500" />
<LiveDot className="text-danger" />`}
        className="col-span-2"
        bodyClassName="grid grid-cols-4 gap-4"
      >
        <AnimationTile label="Audio läuft">
          <EqualizerIcon className="text-success" />
        </AnimationTile>
        <AnimationTile label="Verbindet">
          <TypingDots className="text-stone-500" />
        </AnimationTile>
        <AnimationTile label="Aufnahme">
          <LiveDot className="text-danger" />
        </AnimationTile>
        <AnimationTile label="Lädt">
          <Spinner color="primary" />
        </AnimationTile>
      </ShowcaseSection>
    </ShowcasePage>
  );
}
