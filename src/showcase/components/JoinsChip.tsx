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
  /** Readable name → join, e.g. { "Mikrofon stumm": joinMap.audio.microphoneMute } */
  joins: Record<string, Join | Join[]>;
  /** Copy-ready example */
  code?: string;
}

const describeJoins = (joins: Join | Join[]) =>
  Array.isArray(joins)
    ? `${joins[0].kind} ${joins[0].name}–${joins[joins.length - 1].name}`
    : describeJoin(joins);

/** Small "Joins" chip on every showcase example: which joins it uses, and the code to copy */
export function JoinsChip({ joins, code }: JoinsChipProps) {
  const [wasCopied, setWasCopied] = useState(false);

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setWasCopied(true);
      window.setTimeout(() => setWasCopied(false), 1500);
    } catch {
      // Panels usually have no clipboard; the code is still readable on screen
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
            <pre className="max-h-64 overflow-auto rounded-lg bg-stone-900 p-3 text-xs leading-relaxed text-stone-100">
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
