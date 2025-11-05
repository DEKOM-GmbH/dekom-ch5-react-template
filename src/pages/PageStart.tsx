import { Image } from "@heroui/react"
import { CrButton } from "../components/CrButtons";
import { CrProgressBar } from "../components/CrProgressBar";

export default function PageStart() {
    return (
        <>
            <div className="h-screen w-screen flex flex-col justify-center items-center">

                <div className="flex flex-col justify-center items-center w-3xl">
                    <Image
                        alt="Company Logo"
                        src="/assets/dekom _logo_visual-solutions.png"
                        width={400}
                        radius="none"
                        className=""
                    />
                    
                    <CrProgressBar joinNumber="201" visibilityJoinNumber="201"></CrProgressBar>
                    <div className="m-4" />
                    <CrButton joinNumber="201" loadingJoinNumber="202">System einschalten</CrButton>

                </div>

            </div>
        </>
    );
}