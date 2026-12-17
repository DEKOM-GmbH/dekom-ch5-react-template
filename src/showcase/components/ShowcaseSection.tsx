import { Card, CardBody, CardHeader } from "@heroui/react";
import type { ReactNode } from "react";
import { JoinsChip, type JoinsChipProps } from "./JoinsChip";

export interface ShowcaseSectionProps extends Partial<JoinsChipProps> {
  title: string;
  /** One sentence: when does a panel builder use this example? */
  description?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** One example on a gallery page: title, short description, joins chip and the live example */
export function ShowcaseSection({
  title,
  description,
  joins,
  code,
  children,
  className = "",
  bodyClassName = "",
}: ShowcaseSectionProps) {
  return (
    <Card className={className} shadow="sm">
      <CardHeader className="flex items-start justify-between gap-4 pb-0">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {description && (
            <p className="text-sm text-stone-500">{description}</p>
          )}
        </div>
        {(joins || code) && <JoinsChip joins={joins ?? {}} code={code} />}
      </CardHeader>
      <CardBody className={`gap-4 ${bodyClassName}`}>{children}</CardBody>
    </Card>
  );
}

/** Page frame: a heading and a responsive grid of sections */
export function ShowcasePage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-stone-600">{intro}</p>
      </header>
      <div className="grid grid-cols-2 gap-6">{children}</div>
    </div>
  );
}
