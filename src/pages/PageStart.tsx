import { Image } from "@heroui/react";
import { projectConfig } from "../config";
import { CrButton, CrProgressBar, CrSerialText } from "../core/components";
import { joinMap } from "../joins";
import { strings } from "../strings";

export default function PageStart() {
  const { power, room } = joinMap;

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-8">
      <Image
        alt={projectConfig.project.name}
        src={projectConfig.project.logo}
        width={400}
        radius="none"
      />
      <CrSerialText join={room.title} className="text-3xl font-semibold" />
      <div className="flex w-[32rem] flex-col items-center gap-6">
        <CrProgressBar
          join={power.startupProgress}
          visibleJoin={power.starting}
        />
        <CrButton
          join={power.start}
          loadingJoin={power.starting}
          size="lg"
          color="primary"
          className="h-16 w-80 text-lg"
        >
          {strings.startPage.switchOn}
        </CrButton>
      </div>
    </div>
  );
}
