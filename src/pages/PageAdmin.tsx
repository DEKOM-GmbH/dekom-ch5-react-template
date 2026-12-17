import { Card, CardBody, CardHeader } from "@heroui/react";
import { useConnectionState } from "../core/xpanel";
import { strings } from "../strings";

/**
 * Page 1000: opens after the admin PIN. The processor selects what the panel shows.
 * "Admin verlassen" is in the top bar on all admin pages.
 */
export default function PageAdmin() {
  const connection = useConnectionState();

  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">{strings.adminPage.title}</h1>
      <Card className="max-w-xl">
        <CardHeader className="font-semibold">Info</CardHeader>
        <CardBody>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <dt className="text-stone-500">{strings.adminPage.version}</dt>
            <dd className="font-mono">{__APP_VERSION__}</dd>
            <dt className="text-stone-500">{strings.adminPage.connection}</dt>
            <dd className="font-mono">
              {connection.isEmulator
                ? "Emulator"
                : connection.isWebXPanelActive
                  ? `XPanel ${connection.host} · ${connection.ipId}`
                  : "Touchpanel"}
            </dd>
          </dl>
        </CardBody>
      </Card>
    </div>
  );
}
