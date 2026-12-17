import { Image } from "@heroui/react";
import { projectConfig } from "../config";
import { CrButton, CrSerialText } from "../core/components";
import { joinMap } from "../joins";
import { strings } from "../strings";

/** Page 10: the system is off. The page shows one large button. */
export default function PageStart() {
  const { power, room } = joinMap;

  return (
    <>
      <Image
        alt={projectConfig.project.name}
        src={projectConfig.project.logo}
        width={400}
        radius="none"
      />
      <CrSerialText join={room.title} className="text-3xl font-semibold" />
      <CrButton
        join={power.start}
        size="lg"
        color="primary"
        className="h-16 w-80 text-lg"
      >
        {strings.startPage.switchOn}
      </CrButton>
    </>
  );
}
