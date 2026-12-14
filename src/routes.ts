// Which page the panel shows for each value of the analog page join (analog 1).
// The processor sets the number; the panel only follows.
// DEKOM convention: 10 start, 15 loading, 99 shutdown, 100-400 main pages, 1000+ admin.
import {
  ComputerScreenShareIcon,
  VolumeHighIcon,
} from "@hugeicons/core-free-icons";
import { definePageRoutes } from "./core/router";
import { joinMap } from "./joins";
import PageAdmin from "./pages/PageAdmin";
import PageAudio from "./pages/PageAudio";
import PageLoading from "./pages/PageLoading";
import PagePresentation from "./pages/PagePresentation";
import PageShutdown from "./pages/PageShutdown";
import PageStart from "./pages/PageStart";
import { showcaseRoutes } from "./showcase/showcaseRoutes"; // showcase

export const pageNumbers = {
  start: 10,
  loading: 15,
  shutdown: 99,
  presentation: 100,
  audio: 200,
  admin: 1000,
} as const;

export const pageRoutes = definePageRoutes([
  // Full-screen pages without navigation
  {
    pageNumber: pageNumbers.start,
    path: "/",
    layout: "start",
    page: PageStart,
  },
  {
    pageNumber: pageNumbers.loading,
    path: "/loading",
    layout: "start",
    page: PageLoading,
  },
  {
    pageNumber: pageNumbers.shutdown,
    path: "/shutdown",
    layout: "start",
    page: PageShutdown,
  },

  // Main pages: top bar, bottom navigation, volume strip
  {
    pageNumber: pageNumbers.presentation,
    path: "/main/presentation",
    layout: "main",
    page: PagePresentation,
    navigation: {
      label: "Präsentation",
      requestJoin: joinMap.navigation.presentation,
      icon: ComputerScreenShareIcon,
    },
  },
  {
    pageNumber: pageNumbers.audio,
    path: "/main/audio",
    layout: "main",
    page: PageAudio,
    navigation: {
      label: "Audio",
      requestJoin: joinMap.navigation.audio,
      icon: VolumeHighIcon,
    },
  },
  {
    pageNumber: pageNumbers.admin,
    path: "/admin",
    layout: "main",
    page: PageAdmin,
  },

  ...showcaseRoutes, // showcase
]);
