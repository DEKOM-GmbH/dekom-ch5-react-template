import { Spinner } from "@heroui/react";

/** Blocks the whole UI with a spinner and a message */
export function FullScreenMessage({
  title,
  hint,
}: {
  title: string;
  hint: string;
}) {
  return (
    <div
      role="alertdialog"
      aria-live="assertive"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-stone-900/85 text-center text-white backdrop-blur-sm"
    >
      <Spinner size="lg" color="white" />
      <p className="text-2xl font-semibold">{title}</p>
      <p className="max-w-xl text-base text-stone-300">{hint}</p>
    </div>
  );
}
