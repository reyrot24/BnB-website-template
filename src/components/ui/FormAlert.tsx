import { CircleAlert, CircleCheck } from "lucide-react";
import type { ActionState } from "@/lib/types";

export function FormAlert({ state }: { state: ActionState }) {
  if (!state || (!state.error && !state.message)) return null;
  const error = Boolean(state.error);
  return (
    <div
      role={error ? "alert" : "status"}
      className={`flex basis-full items-start gap-2 rounded-btn border px-3 py-2.5 text-sm ${
        error
          ? "border-red-300 bg-red-50 text-red-800"
          : "border-emerald-300 bg-emerald-50 text-emerald-800"
      }`}
    >
      {error ? <CircleAlert className="mt-0.5 size-4 shrink-0" /> : <CircleCheck className="mt-0.5 size-4 shrink-0" />}
      <span>{state.error ?? state.message}</span>
    </div>
  );
}

export function FieldError({ state, name }: { state: ActionState; name: string }) {
  const msg = state?.fieldErrors?.[name];
  return msg ? <p className="mt-1 text-xs text-red-600">{msg}</p> : null;
}
