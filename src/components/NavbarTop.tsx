import { Navbar, NavbarBrand, NavbarContent, NavbarItem } from "@heroui/react";
import { Button, Image } from "@heroui/react"
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    useDisclosure
} from "@heroui/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Configuration01Icon, ShutDownIcon } from "@hugeicons/core-free-icons"

import TimeOfTheDay from "./TimeOfTheDay";
import { CrButton } from "./CrButtons";

function HandleShutdownConfirm(onClose: () => void) {
    window.CrComLib.publishEvent("boolean", "100", true);
    window.CrComLib.publishEvent("boolean", "100", false);
    onClose();
}


export default function NavbarTop() {
   
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    return (
        <Navbar className="bg-gray-200 h-[100px]" maxWidth="full" isBordered>
            <NavbarBrand>
                <Image
                    alt="Company Logo"
                    src="/assets/dekom _logo_visual-solutions.png"
                    width={200}
                    radius="none"
                />
            </NavbarBrand>

            <NavbarContent justify="center">
                <NavbarItem>
                    <p className="text-lg font-bold text-center"><TimeOfTheDay locale="de-DE" /></p>
                </NavbarItem>
            </NavbarContent>

            <NavbarContent justify="end">
                <NavbarItem>
                    <CrButton joinNumber="301" isIconOnly={true}><HugeiconsIcon icon={Configuration01Icon} size={32}/></CrButton>
                </NavbarItem>
                <NavbarItem>
                    <Button isIconOnly color="danger" onPress={onOpen}><HugeiconsIcon icon={ShutDownIcon} size={32}/></Button>
                    <Modal isOpen={isOpen} size="xl" onOpenChange={onOpenChange}>
                        <ModalContent>
                            {
                                (onClose) => (
                                    <>
                                        <ModalHeader className="text-lg font-bold text-center">Turn Off System?</ModalHeader>
                                        <ModalBody>
                                            <Button onPress={onClose}>Cancel</Button>
                                            <Button onPress={() => HandleShutdownConfirm(onClose)} color="danger">Turn Off</Button>
                                        </ModalBody>
                                    </>
                                )
                            }
                        </ModalContent>
                    </Modal>
                </NavbarItem>
            </NavbarContent>
        </Navbar>
    );
}