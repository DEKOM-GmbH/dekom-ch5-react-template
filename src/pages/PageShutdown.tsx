import { Image, Spinner } from "@heroui/react";
import { projectConfig } from "../config";
import { strings } from "../strings";

/** Page 99: the processor switches all devices off. Then it shows the start page. */
export default function PageShutdown() {
  return (
    <>
      <Image
        alt={projectConfig.project.name}
        src={projectConfig.project.logo}
        width={400}
        radius="none"
      />
      <Spinner size="lg" />
      <p className="text-2xl font-semibold">{strings.shutdownPage.title}</p>
    </>
  );
}
