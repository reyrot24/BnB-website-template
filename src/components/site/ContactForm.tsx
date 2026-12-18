"use client";

import { Send } from "lucide-react";
import { FormAlert } from "@/components/ui/FormAlert";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useFormAction } from "@/components/ui/useFormAction";
import { sendMessage } from "@/lib/actions/public";

export function ContactForm() {
  const { state, pending, onSubmit } = useFormAction(sendMessage);

  if (state?.ok) {
    return (
      <div className="card p-8 text-center">
        <Send className="mx-auto size-10 text-primary" />
        <p className="mt-4 text-lg font-medium">{state.message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" name="name" required className="input" autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="subject">Subject</label>
        <input id="subject" name="subject" className="input" placeholder="Question about a stay…" />
      </div>
      <div>
        <label className="label" htmlFor="body">Message</label>
        <textarea id="body" name="body" required rows={6} className="input" />
      </div>
      <FormAlert state={state} />
      <SubmitButton pending={pending} pendingText="Sending…">
        <Send className="size-4" /> Send message
      </SubmitButton>
    </form>
  );
}
