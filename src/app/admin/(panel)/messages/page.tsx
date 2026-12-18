import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { ActionButton, ConfirmButton } from "@/components/ui/ConfirmButton";
import { deleteMessage, toggleMessageRead } from "@/lib/actions/admin";
import { formatDateTime } from "@/lib/dates";
import { readDb } from "@/lib/db";

export default async function MessagesPage() {
  const { messages } = await readDb();
  const unread = messages.filter((m) => !m.read).length;

  return (
    <>
      <PageHeader title="Messages" description={`Enquiries from the contact form · ${unread} unread`} />
      <div className="space-y-3">
        {messages.map((m) => (
          <article key={m.id} className={`card p-5 ${m.read ? "" : "border-l-4 border-l-primary"}`}>
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className={`font-sans text-base ${m.read ? "font-medium" : "font-semibold"}`}>{m.subject}</h2>
                <p className="text-sm text-muted">
                  {m.name} · <span className="select-all">{m.email}</span> · {formatDateTime(m.createdAt)}
                </p>
              </div>
              <div className="flex gap-1">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="btn-ghost p-2" title="Reply by email">
                  <Reply className="size-4" />
                </a>
                <ActionButton action={toggleMessageRead.bind(null, m.id)} className="btn-ghost p-2" title={m.read ? "Mark as unread" : "Mark as read"}>
                  {m.read ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
                </ActionButton>
                <ConfirmButton action={deleteMessage.bind(null, m.id)} confirmLabel="Delete?" className="btn-ghost p-2 text-red-600" title="Delete">
                  <Trash2 className="size-4" />
                </ConfirmButton>
              </div>
            </header>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line">{m.body}</p>
          </article>
        ))}
        {messages.length === 0 && <p className="card p-10 text-center text-muted">No messages yet.</p>}
      </div>
    </>
  );
}
