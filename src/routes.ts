// This file tells which page the panel shows for each value of the analog page join (analog 1).
// The processor sets the number. The panel only follows it.
// DEKOM convention: 10 start, 15 loading, 99 shutdown, 100-400 main pages, 1000+ admin.
import {
  Camera01Icon,
  ComputerScreenShareIcon,
  InformationCircleIcon,
  Mic01Icon,
} from "@hugeicons/core-free-icons";
import { definePageRoutes } from "./core/router";
import { joinMap } from "./joins";
import PageAdmin from "./pages/PageAdmin";
import PageCamera from "./pages/PageCamera";
import PageLoading from "./pages/PageLoading";
import PageMicrophones from "./pages/PageMicrophones";
import PagePresentation from "./pages/PagePresentation";
import PageShutdown from "./pages/PageShutdown";
import PageStart from "./pages/PageStart";
import { showcaseRoutes } from "./showcase/showcaseRoutes"; // showcase

export const pageNumbers = {
  start: 10,
  loading: 15,
  shutdown: 99,
  presentation: 100,
  microphones: 200,
  camera: 300,
  admin: 1000,
} as const;

export const pageRoutes = definePageRoutes([
  // Full-screen pages with no navigation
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

  // Main pages: top bar, bottom navigation and volume strip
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
  ...showcaseRoutes.afterPresentation, // showcase
  {
    pageNumber: pageNumbers.camera,
    path: "/main/camera",
    layout: "main",
    page: PageCamera,
    navigation: {
      label: "Kamera",
      requestJoin: joinMap.navigation.camera,
      icon: Camera01Icon,
    },
  },
  {
    pageNumber: pageNumbers.microphones,
    path: "/main/microphones",
    layout: "main",
    page: PageMicrophones,
    navigation: {
      label: "Mikrofone",
      requestJoin: joinMap.navigation.microphones,
      icon: Mic01Icon,
    },
  },
  ...showcaseRoutes.afterMicrophones, // showcase

  // Admin pages: they have their own bottom navigation and "Admin verlassen" in the top bar
  {
    pageNumber: pageNumbers.admin,
    path: "/admin",
    layout: "main",
    section: "admin",
    page: PageAdmin,
    navigation: {
      label: "System",
      // A request for the admin start page is the same as a request to enter admin
      requestJoin: joinMap.admin.enter,
      icon: InformationCircleIcon,
    },
  },
  ...showcaseRoutes.admin, // showcase
]);
