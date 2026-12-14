import { Tab, Tabs } from "@heroui/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useLocation } from "react-router";
import { CrButton } from "../core/components";
import { sendJoin } from "../core/joins";
import { joinMap } from "../joins";
import { strings } from "../strings";

export default function NavbarBottom() {
  const { pathname } = useLocation();

  return (
    <div className="relative flex h-[100px] w-screen items-center justify-center bg-stone-100">
      <CrButton
        join={joinMap.navigation.back}
        className="absolute left-4"
        startContent={<HugeiconsIcon icon={ArrowLeft01Icon} size={28} />}
      >
        {strings.navigation.back}
      </CrButton>
      {/* The processor decides the page: a tab only asks for it */}
      <Tabs
        selectedKey={pathname}
        color="secondary"
        aria-label="Navigation"
        variant="bordered"
        size="lg"
      >
        <Tab
          key="/main"
          title="Modus"
          onClick={() => sendJoin.pulse(joinMap.pages.mode)}
        />
        <Tab
          key="/main/audio"
          title="Audio"
          onClick={() => sendJoin.pulse(joinMap.pages.audio)}
        />
        <Tab key="light" title="Licht" isDisabled />
        <Tab key="blinds" title="Jalousie" isDisabled />
      </Tabs>
    </div>
  );
}
