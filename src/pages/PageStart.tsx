import { Image } from "@heroui/react";
import { CrButton } from "../components/CrButtons";
import { CrProgressBar } from "../components/CrProgressBar";

export default function PageStart() {
  return (
    <>
      <div className="flex h-screen w-screen flex-col items-center justify-center">
        <div className="w-3xl flex flex-col items-center justify-center">
          <Image
            alt="Company Logo"
            src="./assets/dekom-logo.png"
            width={400}
            radius="none"
            className=""
          />

          <CrProgressBar
            joinNumber="201"
            visibilityJoinNumber="201"
          ></CrProgressBar>
          <div className="m-4" />
          <CrButton joinNumber="201" loadingJoinNumber="202">
            System einschalten
          </CrButton>
        </div>
      </div>
    </>
  );
}
