"use client";

import { LogIn } from "lucide-react";
import { FormAlert } from "@/components/ui/FormAlert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useFormAction } from "@/components/ui/useFormAction";
import { login } from "@/lib/actions/auth";

export function LoginForm({ next }: { next: string }) {
  const { state, pending, onSubmit } = useFormAction(login);
  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6 shadow-xl shadow-foreground/5">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="input" autoFocus />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      <FormAlert state={state} />
      <SubmitButton pending={pending} className="btn-primary w-full" pendingText="Signing in…">
        <LogIn className="size-4" /> Sign in
      </SubmitButton>
    </form>
  );
}
