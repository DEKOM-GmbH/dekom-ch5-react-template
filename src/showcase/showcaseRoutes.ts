// Gallery pages, numbered 2000-2100 on the analog page join.
// `npm run new-project` deletes the whole src/showcase folder and the lines
// marked "showcase" in src/routes.ts, src/App.tsx and src/emulatorScenario.ts.
import {
  CallIcon,
  Camera01Icon,
  ComputerScreenShareIcon,
  DashboardSquare01Icon,
  GridTableIcon,
  Home01Icon,
  KeyboardIcon,
  Layout01Icon,
  PaintBoardIcon,
  SlidersHorizontalIcon,
  SquareIcon,
  Tv01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import type { ComponentType } from "react";
import type { PageRoute } from "../core/router";
import ShowcaseAudio from "./pages/ShowcaseAudio";
import ShowcaseButtons from "./pages/ShowcaseButtons";
import ShowcaseCamera from "./pages/ShowcaseCamera";
import ShowcaseConferencing from "./pages/ShowcaseConferencing";
import ShowcaseDisplays from "./pages/ShowcaseDisplays";
import ShowcaseInputs from "./pages/ShowcaseInputs";
import ShowcaseLookAndFeel from "./pages/ShowcaseLookAndFeel";
import ShowcaseMatrix from "./pages/ShowcaseMatrix";
import ShowcaseOverlays from "./pages/ShowcaseOverlays";
import ShowcaseRoom from "./pages/ShowcaseRoom";
import ShowcaseSources from "./pages/ShowcaseSources";
import { showcaseJoinMap } from "./showcaseJoins";

interface GalleryPage {
  label: string;
  slug: string;
  icon: IconSvgElement;
  page: ComponentType;
}

const galleryPages: GalleryPage[] = [
  {
    label: "Buttons",
    slug: "buttons",
    icon: SquareIcon,
    page: ShowcaseButtons,
  },
  {
    label: "Audio",
    slug: "audio",
    icon: SlidersHorizontalIcon,
    page: ShowcaseAudio,
  },
  {
    label: "Quellen",
    slug: "sources",
    icon: ComputerScreenShareIcon,
    page: ShowcaseSources,
  },
  {
    label: "Matrix",
    slug: "matrix",
    icon: GridTableIcon,
    page: ShowcaseMatrix,
  },
  { label: "Raum", slug: "room", icon: Home01Icon, page: ShowcaseRoom },
  { label: "Kamera", slug: "camera", icon: Camera01Icon, page: ShowcaseCamera },
  {
    label: "Displays",
    slug: "displays",
    icon: Tv01Icon,
    page: ShowcaseDisplays,
  },
  {
    label: "Konferenz",
    slug: "conferencing",
    icon: CallIcon,
    page: ShowcaseConferencing,
  },
  {
    label: "Eingaben",
    slug: "inputs",
    icon: KeyboardIcon,
    page: ShowcaseInputs,
  },
  {
    label: "Overlays",
    slug: "overlays",
    icon: Layout01Icon,
    page: ShowcaseOverlays,
  },
  {
    label: "Look & Feel",
    slug: "look-and-feel",
    icon: PaintBoardIcon,
    page: ShowcaseLookAndFeel,
  },
];

export const firstShowcasePageNumber = 2000;

/** Routes for src/routes.ts; the sidebar reads `showcaseSidebar` */
export const showcaseRoutes: PageRoute<"showcase">[] = galleryPages.map(
  (galleryPage, index) => ({
    pageNumber: firstShowcasePageNumber + index * 10,
    path: `/showcase/${galleryPage.slug}`,
    layout: "showcase",
    page: galleryPage.page,
    // The first gallery page is also the "Galerie" tab in the bottom navigation
    navigation:
      index === 0
        ? {
            label: "Galerie",
            requestJoin: showcaseJoinMap.navigation[0],
            icon: DashboardSquare01Icon,
          }
        : undefined,
  }),
);

export const showcaseSidebar = galleryPages.map((galleryPage, index) => ({
  label: galleryPage.label,
  icon: galleryPage.icon,
  path: showcaseRoutes[index].path,
  pageNumber: showcaseRoutes[index].pageNumber,
  requestJoin: showcaseJoinMap.navigation[index],
}));
