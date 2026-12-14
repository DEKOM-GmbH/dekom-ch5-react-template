import {
  Button,
  Image,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
} from "@heroui/react";
import { Configuration01Icon, ShutDownIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { projectConfig } from "../config";
import { CrSerialText } from "../core/components";
import { AdminPinDialog, ShutdownDialog } from "../core/overlays";
import { XPanelIpIdPicker } from "../core/xpanel";
import { joinMap } from "../joins";
import TimeOfTheDay from "./TimeOfTheDay";

export default function NavbarTop() {
  const [isShutdownOpen, setShutdownOpen] = useState(false);
  const [isAdminPinOpen, setAdminPinOpen] = useState(false);

  return (
    <Navbar className="h-[100px] bg-stone-200" maxWidth="full" isBordered>
      <NavbarBrand className="gap-6">
        <Image
          alt={projectConfig.project.name}
          src={projectConfig.project.logo}
          width={200}
          radius="none"
        />
        <CrSerialText
          join={joinMap.room.title}
          className="text-xl font-semibold"
        />
      </NavbarBrand>

      <NavbarContent justify="center">
        <NavbarItem>
          <p className="text-center text-lg font-bold">
            <TimeOfTheDay />
          </p>
        </NavbarItem>
      </NavbarContent>

      <NavbarContent justify="end">
        <NavbarItem>
          <XPanelIpIdPicker />
        </NavbarItem>
        <NavbarItem>
          <Button
            isIconOnly
            aria-label="Admin"
            onPress={() => setAdminPinOpen(true)}
          >
            <HugeiconsIcon icon={Configuration01Icon} size={32} />
          </Button>
        </NavbarItem>
        <NavbarItem>
          <Button
            isIconOnly
            aria-label="Ausschalten"
            color="danger"
            onPress={() => setShutdownOpen(true)}
          >
            <HugeiconsIcon icon={ShutDownIcon} size={32} />
          </Button>
        </NavbarItem>
      </NavbarContent>

      <ShutdownDialog
        isOpen={isShutdownOpen}
        onOpenChange={setShutdownOpen}
        shutdownJoin={joinMap.power.shutdown}
      />
      <AdminPinDialog
        isOpen={isAdminPinOpen}
        onOpenChange={setAdminPinOpen}
        pin={projectConfig.admin.pin}
        enterAdminJoin={joinMap.admin.enter}
      />
    </Navbar>
  );
}
