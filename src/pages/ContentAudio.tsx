import { CrProgressBar, CrProgressCircular } from "../core/components";
import { joinMap } from "../joins";

export default function ContentAudio() {
  const { audio } = joinMap;

  return (
    <div className="flex h-[calc(100vh-200px)] flex-col items-center justify-center gap-10 p-10">
      <CrProgressBar join={audio.level} label="Pegel" className="max-w-2xl" />
      <CrProgressCircular
        join={audio.volume}
        label="Lautstärke"
        classNames={{ svg: "size-40", value: "text-2xl" }}
      />
    </div>
  );
}
