import {
  Button,
  Image,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
} from "@heroui/react";
import {
  Configuration01Icon,
  Logout01Icon,
  ShutDownIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { useLocation } from "react-router";
import { projectConfig } from "../config";
import { CrSerialText } from "../core/components";
import { sendJoin } from "../core/joins";
import { AdminPinDialog, ShutdownDialog } from "../core/overlays";
import { findRouteForPath, routeSection } from "../core/router";
import { ThemeToggleButton } from "../core/theme";
import { XPanelIpIdPicker } from "../core/xpanel";
import { joinMap } from "../joins";
import { pageRoutes } from "../routes";
import { strings } from "../strings";
import TimeOfTheDay from "./TimeOfTheDay";

export default function NavbarTop() {
  const [isShutdownOpen, setShutdownOpen] = useState(false);
  const [isAdminPinOpen, setAdminPinOpen] = useState(false);
  const { pathname } = useLocation();
  const isAdminSection =
    routeSection(findRouteForPath(pageRoutes, pathname)) === "admin";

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
        {projectConfig.ui.showThemeToggle && (
          <NavbarItem>
            <ThemeToggleButton />
          </NavbarItem>
        )}
        <NavbarItem>
          {isAdminSection ? (
            <Button
              size="lg"
              color="warning"
              variant="flat"
              startContent={<HugeiconsIcon icon={Logout01Icon} size={24} />}
              onPress={() => sendJoin.pulse(joinMap.admin.leave)}
            >
              {strings.adminPage.leave}
            </Button>
          ) : (
            <Button
              isIconOnly
              aria-label="Admin"
              onPress={() => setAdminPinOpen(true)}
            >
              <HugeiconsIcon icon={Configuration01Icon} size={32} />
            </Button>
          )}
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
        fallbackPin={projectConfig.admin.pin}
        processorPinJoin={joinMap.admin.processorPin}
        timeoutSeconds={projectConfig.admin.pinDialogTimeoutSeconds}
        enterAdminJoin={joinMap.admin.enter}
      />
    </Navbar>
  );
}
