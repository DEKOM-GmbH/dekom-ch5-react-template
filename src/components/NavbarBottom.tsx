import { Tabs, Tab } from "@heroui/react";
import { useLocation } from "react-router";
import { CrButton } from "./CrButtons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";

function Navigate51(){
    window.CrComLib.publishEvent("boolean", "51", true);
    window.CrComLib.publishEvent("boolean", "51", false);
}
function Navigate52(){
    window.CrComLib.publishEvent("boolean", "52", true);
    window.CrComLib.publishEvent("boolean", "52", false);
}


export default function NavbarBottom() {

    const {pathname} = useLocation();

    return (
        <div className="w-screen h-[100px] flex justify-center items-center bg-gray-100">
                <CrButton joinNumber="204" className="absolute left-0">
                    <HugeiconsIcon icon={ArrowLeft01Icon} size={32}/>
                    Zurück
                </CrButton>
                <Tabs selectedKey={pathname} className="m-auto" color="secondary" aria-label="Bottom Navigation" variant="bordered">
                    <Tab key="/main" title="Mode" onClick={Navigate51}/>
                    <Tab key="/main/audio" title="Camera" onClick={Navigate52}/>
                    <Tab key="audio" title="Audio" />
                    <Tab key="light" title="Lighting" />
                    <Tab key="jalousie" title="Jalousie" />
                </Tabs>
        </div>
    );
}