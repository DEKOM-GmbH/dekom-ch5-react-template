import { Button, Card, CardBody, CardHeader } from "@heroui/react";
import { Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { sendJoin } from "../core/joins";
import { useConnectionState } from "../core/xpanel";
import { joinMap } from "../joins";
import { strings } from "../strings";

/** Page 1000: reached after the admin PIN; the processor decides what is shown */
export default function PageAdmin() {
  const connection = useConnectionState();

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{strings.adminPage.title}</h1>
        <Button
          size="lg"
          startContent={<HugeiconsIcon icon={Logout01Icon} size={24} />}
          onPress={() => sendJoin.pulse(joinMap.admin.leave)}
        >
          {strings.adminPage.leave}
        </Button>
      </div>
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
