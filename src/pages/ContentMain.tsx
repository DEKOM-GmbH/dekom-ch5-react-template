import { Card, CardBody, CardHeader } from "@heroui/react";
import { CrButton } from "../components/CrButtons";

export default function ContentMain() {
  return (
    <div className="flex h-[1000px] flex-col justify-center">
      <div className="m-4 flex flex-row justify-between">
        <div className="flex flex-auto flex-col justify-center">
          <center>Townhall Mode</center>
          <CrButton joinNumber="301" className="h-20">
            MTR
          </CrButton>
          <CrButton joinNumber="302" className="h-20">
            Direct Präsentation
          </CrButton>
        </div>
        <div className="w-3xl flex flex-col px-8">
          <Card>
            <CardHeader>aaaa</CardHeader>
            <CardBody>bbbb</CardBody>
          </Card>
        </div>
        <div className="flex-auto">Test</div>
      </div>
    </div>
  );
}
