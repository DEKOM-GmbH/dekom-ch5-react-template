import { Image } from "@heroui/react";
import { projectConfig } from "../config";
import { CrProgressBar } from "../core/components";
import { joinMap } from "../joins";
import { strings } from "../strings";

/** Page 15: the processor switches on the displays, the DSP and the cameras */
export default function PageLoading() {
  return (
    <>
      <Image
        alt={projectConfig.project.name}
        src={projectConfig.project.logo}
        width={400}
        radius="none"
      />
      <p className="text-2xl font-semibold">{strings.loadingPage.title}</p>
      <CrProgressBar
        join={joinMap.power.startupProgress}
        aria-label={strings.loadingPage.title}
        className="w-[32rem]"
      />
    </>
  );
}
