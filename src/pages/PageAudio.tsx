import { CrProgressBar, CrProgressCircular } from "../core/components";
import { joinMap } from "../joins";

/** Page 200 */
export default function PageAudio() {
  const { audio } = joinMap;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-10 p-10">
      <CrProgressBar join={audio.level} label="Pegel" className="max-w-2xl" />
      <CrProgressCircular
        join={audio.volume}
        label="Lautstärke"
        classNames={{ svg: "size-40", value: "text-2xl" }}
      />
    </div>
  );
}
