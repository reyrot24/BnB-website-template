"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { ActionState } from "@/lib/types";

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

/**
 * Like useActionState, but submits via onSubmit so React does NOT reset the
 * form afterwards (React resets forms after `<form action>` submissions, which
 * would wipe the user's input when validation fails).
 *
 * `successCount` increases after each successful submit — use it as a `key`
 * to clear "add new" forms.
 */
export function useFormAction(action: Action) {
  const [state, dispatch, pending] = useActionState(
    async (prev: (ActionState & { successCount?: number }) | null, fd: FormData) => {
      const res = await action(prev, fd);
      return { ...res, successCount: (prev?.successCount ?? 0) + (res?.ok ? 1 : 0) };
    },
    null,
  );

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    startTransition(() => dispatch(fd));
  }

  return { state, pending, onSubmit, successCount: state?.successCount ?? 0 };
}
