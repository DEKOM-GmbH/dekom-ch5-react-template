import { useEffect, useState } from "react";

/** Weekday, date and time. It updates each second. */
export default function TimeOfTheDay({
  locale = "de-DE",
}: {
  locale?: string;
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      {now.toLocaleDateString(locale, { weekday: "long" })},{" "}
      {now.toLocaleDateString(locale)}{" "}
      {now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
    </>
  );
}
