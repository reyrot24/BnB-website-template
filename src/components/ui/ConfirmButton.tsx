"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";

/**
 * Button that asks for a second click before running a (server) action.
 * Used for destructive actions like deleting rooms or reservations.
 */
export function ConfirmButton({
  action,
  children,
  confirmLabel = "Click to confirm",
  className = "btn-ghost text-red-600 hover:text-red-700",
  title,
}: {
  action: () => Promise<unknown>;
  children: ReactNode;
  confirmLabel?: string;
  className?: string;
  title?: string;
}) {
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      title={title}
      disabled={pending}
      className={armed ? "btn-danger" : className}
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (!armed) return setArmed(true);
        start(async () => {
          await action();
          setArmed(false);
        });
      }}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : armed ? confirmLabel : children}
    </button>
  );
}

/** Runs a server action on click with a pending state (no confirmation). */
export function ActionButton({
  action,
  children,
  className = "btn-outline",
  title,
}: {
  action: () => Promise<unknown>;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      title={title}
      disabled={pending}
      className={className}
      onClick={() => start(async () => void (await action()))}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : children}
    </button>
  );
}
