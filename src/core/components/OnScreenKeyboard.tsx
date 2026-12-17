import { Button } from "@heroui/react";
import { useState } from "react";

export interface OnScreenKeyboardProps {
  /** The keyboard calls this function with a character, or with "Backspace" / "Enter" */
  onKey: (key: string) => void;
  className?: string;
}

// German QWERTZ. Users in Germany expect this layout on a panel.
const letterRows = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "ß"],
  ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
  ["y", "x", "c", "v", "b", "n", "m", ",", ".", "-"],
];

/**
 * Touch keyboard for serial text on panels (room names, dial strings, search).
 * It only reports the keys. The caller keeps the text and decides when to send it.
 */
export function OnScreenKeyboard({
  onKey,
  className = "",
}: OnScreenKeyboardProps) {
  const [isShifted, setShifted] = useState(false);

  const typeLetter = (letter: string) => {
    onKey(isShifted ? letter.toUpperCase() : letter);
    setShifted(false);
  };

  const keyClass = "h-12 min-w-0 flex-1 px-0 text-lg";

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {letterRows.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1.5">
          {rowIndex === 3 && (
            <Button
              className={`${keyClass} flex-[1.5]`}
              color={isShifted ? "primary" : "default"}
              onPress={() => setShifted(!isShifted)}
            >
              ⇧
            </Button>
          )}
          {row.map((letter) => (
            <Button
              key={letter}
              className={keyClass}
              onPress={() => typeLetter(letter)}
            >
              {isShifted ? letter.toUpperCase() : letter}
            </Button>
          ))}
          {rowIndex === 0 && (
            <Button
              className={`${keyClass} flex-[1.5]`}
              onPress={() => onKey("Backspace")}
            >
              ⌫
            </Button>
          )}
        </div>
      ))}
      <div className="flex gap-1.5">
        <Button className={`${keyClass} flex-[6]`} onPress={() => onKey(" ")}>
          Leerzeichen
        </Button>
        <Button
          className={`${keyClass} flex-[2]`}
          color="primary"
          onPress={() => onKey("Enter")}
        >
          OK
        </Button>
      </div>
    </div>
  );
}
