import { addToast } from "@heroui/react";
import { useEffect, useRef } from "react";
import type { SerialJoin } from "../joins";
import { useSerialJoin } from "../joins/useJoins";

export interface SerialJoinToastsProps {
  /** Each new non-empty text from the processor becomes a toast */
  join: SerialJoin;
  title?: string;
  color?:
    "default" | "primary" | "secondary" | "success" | "warning" | "danger";
}

/** Lets the processor show messages ("Projektor 1: Lampe tauschen") without a page of its own */
export function SerialJoinToasts({
  join,
  title = "Hinweis",
  color = "warning",
}: SerialJoinToastsProps) {
  const text = useSerialJoin(join).value;
  const lastShownText = useRef("");

  useEffect(() => {
    if (text && text !== lastShownText.current) {
      addToast({ title, description: text, color });
    }
    lastShownText.current = text;
  }, [text, title, color]);

  return null;
}
