import { Outlet } from "react-router";
import NavbarBottom from "../components/NavbarBottom";
import NavbarTop from "../components/NavbarTop";
import VolumeStrip from "../components/VolumeStrip";

/**
 * Frame of all main pages: top bar, page content with the volume strip
 * on the right, and bottom navigation. Only the content area changes between pages.
 */
export default function MainLayout() {
  return (
    <div className="flex h-screen w-screen flex-col bg-stone-100">
      <NavbarTop />
      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
        <VolumeStrip />
      </div>
      <NavbarBottom />
    </div>
  );
}
