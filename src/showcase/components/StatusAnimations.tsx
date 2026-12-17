import "./statusAnimations.css";

/** Bars that move up and down while audio plays */
export function EqualizerIcon({ className = "" }: { className?: string }) {
  return (
    <span className={`flex h-8 items-end gap-1 ${className}`} aria-hidden>
      {[0, 0.3, 0.15, 0.45].map((delay) => (
        <span
          key={delay}
          className="equalizer-bar h-full w-1.5 rounded-full bg-current"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}

/** Three dots for "connecting", "dialing", "waiting for the processor" */
export function TypingDots({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-1.5 ${className}`} aria-hidden>
      {[0, 0.2, 0.4].map((delay) => (
        <span
          key={delay}
          className="typing-dot size-2.5 rounded-full bg-current"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}

/** A dot with a ripple: live, on air, recording */
export function LiveDot({ className = "" }: { className?: string }) {
  return (
    <span className={`relative grid size-8 place-items-center ${className}`}>
      <span className="signal-wave absolute inset-0 rounded-full bg-current" />
      <span className="relative size-3.5 rounded-full bg-current" />
    </span>
  );
}
