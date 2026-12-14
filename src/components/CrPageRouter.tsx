import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { useDigitalJoin } from "../core/joins";
import { joinMap } from "../joins";

/**
 * Follows the processor's digital page joins (high = show this page).
 * Phase 3 replaces this with the analog page router on system.currentPage.
 */
export default function CrPageRouter() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const showStart = useDigitalJoin(joinMap.pages.start).value;
  const showMode = useDigitalJoin(joinMap.pages.mode).value;
  const showAudio = useDigitalJoin(joinMap.pages.audio).value;

  useEffect(() => {
    const wantedPath = showStart
      ? "/"
      : showMode
        ? "/main"
        : showAudio
          ? "/main/audio"
          : undefined;
    if (wantedPath && wantedPath !== pathname) navigate(wantedPath);
  }, [showStart, showMode, showAudio, pathname, navigate]);

  return null;
}
