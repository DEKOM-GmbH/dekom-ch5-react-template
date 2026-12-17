import {
  Button,
  Chip,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@heroui/react";
import { useState } from "react";
import { describeJoin, type Join } from "../../core/joins";

export interface JoinsChipProps {
  /** Readable name → join, for example { "Mikrofon stumm": joinMap.audio.microphoneMute } */
  joins: Record<string, Join | Join[]>;
  /** An example that you can copy */
  code?: string;
}

const describeJoins = (joins: Join | Join[]) =>
  Array.isArray(joins)
    ? `${joins[0].kind} ${joins[0].name}–${joins[joins.length - 1].name}`
    : describeJoin(joins);

/** Small "Joins" chip on each showcase example. It shows the joins of the example and the code to copy. */
export function JoinsChip({ joins, code }: JoinsChipProps) {
  const [wasCopied, setWasCopied] = useState(false);

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setWasCopied(true);
      window.setTimeout(() => setWasCopied(false), 1500);
    } catch {
      // Usually, panels have no clipboard. But you can read the code on the screen.
    }
  };

  return (
    <Popover placement="bottom-end">
      <PopoverTrigger>
        <Chip
          as="button"
          size="sm"
          variant="flat"
          color="secondary"
          className="cursor-pointer font-mono"
        >
          {Object.keys(joins).length > 0 ? "Joins" : "Code"}
        </Chip>
      </PopoverTrigger>
      <PopoverContent className="max-w-xl items-stretch p-4">
        {Object.keys(joins).length > 0 && (
          <table className="mb-3 text-sm">
            <tbody>
              {Object.entries(joins).map(([label, join]) => (
                <tr key={label}>
                  <td className="pr-4 text-stone-500">{label}</td>
                  <td className="font-mono">{describeJoins(join)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {code && (
          <>
            <pre className="max-h-64 overflow-auto rounded-lg bg-zinc-900 p-3 text-xs leading-relaxed text-zinc-100">
              {code.trim()}
            </pre>
            <Button
              size="sm"
              variant="flat"
              className="mt-2 self-end"
              onPress={copyCode}
            >
              {wasCopied ? "Kopiert" : "Code kopieren"}
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
