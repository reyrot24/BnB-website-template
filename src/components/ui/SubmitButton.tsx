"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export function SubmitButton({
  children,
  pending = false,
  className = "btn-primary",
  pendingText,
}: {
  children: ReactNode;
  pending?: boolean;
  className?: string;
  pendingText?: string;
}) {
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending && pendingText ? pendingText : children}
    </button>
  );
}
