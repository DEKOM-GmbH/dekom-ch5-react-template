// The showcase has two parts:
// - A demo room: extra main and admin pages that operate as a real DEKOM panel
//   (Videokonferenz 300, Kamera 400, Raum 500, admin 1100-1500).
// - The component gallery, with the numbers 2000-2110. The "Galerie" tab opens it.
// `npm run new-project` deletes the full src/showcase folder. It also deletes the lines
// with the "showcase" marker in src/routes.ts, src/App.tsx and src/emulatorScenario.ts.
import {
  AudioWave01Icon,
  CallIcon,
  Camera01Icon,
  CircleArrowReload01Icon,
  Home09Icon,
  JusticeScale01Icon,
  Settings02Icon,
  Tv02Icon,
  Video01Icon,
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
import DemoAdminAudioMatrix from "./demoRoom/DemoAdminAudioMatrix";
import DemoAdminMedia from "./demoRoom/DemoAdminMedia";
import DemoAdminRoomSetup from "./demoRoom/DemoAdminRoomSetup";
import DemoAdminSimulation from "./demoRoom/DemoAdminSimulation";
import DemoAdminVideoMatrix from "./demoRoom/DemoAdminVideoMatrix";
import DemoCamera from "./demoRoom/DemoCamera";
import DemoConference from "./demoRoom/DemoConference";
import DemoRoom from "./demoRoom/DemoRoom";
import ShowcaseAudio from "./pages/ShowcaseAudio";
import ShowcaseButtons from "./pages/ShowcaseButtons";
import ShowcaseCamera from "./pages/ShowcaseCamera";
import ShowcaseConferencing from "./pages/ShowcaseConferencing";
import ShowcaseCourtroom from "./pages/ShowcaseCourtroom";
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
  {
    label: "Sitzungssaal",
    slug: "courtroom",
    icon: JusticeScale01Icon,
    page: ShowcaseCourtroom,
  },
];

export const firstGalleryPageNumber = 2000;

/** Gallery pages. The sidebar reads `showcaseSidebar`. */
export const galleryRoutes: PageRoute<"showcase">[] = galleryPages.map(
  (galleryPage, index) => ({
    pageNumber: firstGalleryPageNumber + index * 10,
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
  path: galleryRoutes[index].path,
  pageNumber: galleryRoutes[index].pageNumber,
  requestJoin: showcaseJoinMap.navigation[index],
}));

export const demoPageNumbers = {
  conference: 300,
  camera: 400,
  room: 500,
  roomSetup: 1100,
  mediaTechnology: 1200,
  videoMatrix: 1300,
  audioMatrix: 1400,
  simulation: 1500,
} as const;

const { demoNavigation } = showcaseJoinMap;

/** src/routes.ts spreads these routes at three locations, so that the tabs stay in a logical sequence */
export const showcaseRoutes = {
  afterPresentation: [
    {
      pageNumber: demoPageNumbers.conference,
      path: "/main/conference",
      layout: "main",
      page: DemoConference,
      navigation: {
        label: "Videokonferenz",
        requestJoin: demoNavigation.conference,
        icon: Video01Icon,
      },
    },
    {
      pageNumber: demoPageNumbers.camera,
      path: "/main/camera",
      layout: "main",
      page: DemoCamera,
      navigation: {
        label: "Kamera",
        requestJoin: demoNavigation.camera,
        icon: Camera01Icon,
      },
    },
  ],
  afterMicrophones: [
    {
      pageNumber: demoPageNumbers.room,
      path: "/main/room",
      layout: "main",
      page: DemoRoom,
      navigation: {
        label: "Raum",
        requestJoin: demoNavigation.room,
        icon: Home09Icon,
      },
    },
    ...galleryRoutes,
  ],
  admin: [
    {
      pageNumber: demoPageNumbers.roomSetup,
      path: "/admin/room-setup",
      layout: "main",
      section: "admin",
      page: DemoAdminRoomSetup,
      navigation: {
        label: "Räume",
        requestJoin: demoNavigation.roomSetup,
        icon: Settings02Icon,
      },
    },
    {
      pageNumber: demoPageNumbers.mediaTechnology,
      path: "/admin/media",
      layout: "main",
      section: "admin",
      page: DemoAdminMedia,
      navigation: {
        label: "Medientechnik",
        requestJoin: demoNavigation.mediaTechnology,
        icon: Tv02Icon,
      },
    },
    {
      pageNumber: demoPageNumbers.videoMatrix,
      path: "/admin/video-matrix",
      layout: "main",
      section: "admin",
      page: DemoAdminVideoMatrix,
      navigation: {
        label: "Videomatrix",
        requestJoin: demoNavigation.videoMatrix,
        icon: GridTableIcon,
      },
    },
    {
      pageNumber: demoPageNumbers.audioMatrix,
      path: "/admin/audio-matrix",
      layout: "main",
      section: "admin",
      page: DemoAdminAudioMatrix,
      navigation: {
        label: "Audiomatrix",
        requestJoin: demoNavigation.audioMatrix,
        icon: AudioWave01Icon,
      },
    },
    {
      pageNumber: demoPageNumbers.simulation,
      path: "/admin/simulation",
      layout: "main",
      section: "admin",
      page: DemoAdminSimulation,
      navigation: {
        label: "Ereignisse",
        requestJoin: demoNavigation.simulation,
        icon: CircleArrowReload01Icon,
      },
    },
  ],
} satisfies Record<string, PageRoute<"main" | "showcase">[]>;
