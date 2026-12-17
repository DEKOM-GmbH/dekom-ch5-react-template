import { CrMuteButton, CrSlider } from "../core/components";
import { joinMap } from "../joins";
import { strings } from "../strings";

/** Master volume on all main pages. It is the control that users use most in a meeting room. */
export default function VolumeStrip() {
  const { audio } = joinMap;

  return (
    <aside className="flex w-28 flex-col items-center gap-4 border-l border-stone-200 bg-content1 py-6">
      <span className="text-sm font-medium text-stone-500">
        {strings.volumeStrip.label}
      </span>
      <CrSlider
        join={audio.volume}
        aria-label={strings.volumeStrip.label}
        orientation="vertical"
        showTooltip={false}
        className="min-h-0 flex-1"
      />
      <CrMuteButton join={audio.speakerMute} device="speaker" size="lg" />
    </aside>
  );
}
