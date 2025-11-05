import { Card, CardBody, CardHeader } from "@heroui/react";
import { MuteButtonType } from "../assets/variables/enums";
import { CrButton } from "../components/CrButtons";
import { CrProgressBar } from "../components/CrProgressBar";
import { CrProgressCircular } from "../components/CrProgressCircular";
import { CrSlider } from "../components/CrSliders";

export default function ContentMain() {
    return (
        <div className="h-[1000px] flex flex-col justify-center">
            <div className="flex flex-row justify-between m-4">
                <div className="flex flex-col flex-auto justify-center">
                    <center>Townhall Mode</center>
                    <CrButton joinNumber="301" className="h-20">MTR</CrButton>
                    <CrButton joinNumber="302" className="h-20">Direct Präsentation</CrButton>
                </div>
                <div className="flex flex-col w-3xl px-8">
                    
                    <Card>
                        <CardHeader>
                            aaaa
                        </CardHeader>
                        <CardBody>
                            bbbb
                        </CardBody>
                    </Card>
                </div>
                <div className="flex-auto">Test</div>
            </div>
        </div>
    );
}