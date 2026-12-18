"use client";

import { Fragment, type ReactNode } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useFormAction } from "@/components/ui/useFormAction";
import type { ActionState } from "@/lib/types";

/**
 * Wraps a server action in a form with pending state + success/error message.
 * Children can be plain (server-rendered) inputs. Pass `resetOnSuccess` for
 * "add new" forms so they clear after saving.
 */
export function ActionForm({
  action,
  children,
  submitLabel = "Save changes",
  className = "space-y-4",
  footer,
  resetOnSuccess = false,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  children: ReactNode;
  submitLabel?: ReactNode;
  className?: string;
  footer?: ReactNode;
  resetOnSuccess?: boolean;
}) {
  const { state, pending, onSubmit, successCount } = useFormAction(action);
  return (
    <form onSubmit={onSubmit} className={className}>
      <Fragment key={resetOnSuccess ? successCount : 0}>{children}</Fragment>
      <FormAlert state={state} />
      <div className="flex flex-wrap items-center gap-2">
        <SubmitButton pending={pending} pendingText="Saving…">{submitLabel}</SubmitButton>
        {footer}
      </div>
    </form>
  );
}
