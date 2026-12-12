"use client";

import Link from "next/link";
import { ConfirmButton } from "@/components/confirm-button";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  FileText,
  MessagesSquare,
  Paperclip,
  PenLine,
  Send,
  Users,
  X,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  ACCEPT_ATTRIBUTE,
  ALLOWED_SUMMARY,
  checkAttachment,
  formatBytes,
  type AllowedType,
} from "@/lib/attachments";
import { readProfile } from "@/lib/dashboard-prefs";

/**
 * Starting a message.
 *
 * Messaging on the Hub goes through the platform: a business never has to hand over
 * an address, and a provider sees what they are being asked before they reply. This
 * page is the compose step, reached from the main page.
 *
 * Attachments are real: the type is checked against an allow-list before the file is
 * accepted, and a file that is not on the list is refused with the reason rather
 * than silently dropped. The rules live in lib/attachments.ts.
 *
 * Sending is still not wired up, there is no message store yet, and the page says
 * so on submit rather than pretending.
 */

/**
 * The people on the Hub's own side, who the account deals with. These are the two
 * names the client gave us. Their town is deliberately left off: we were given
 * names, not locations, and inventing one for a real person is not ours to do.
 */
const PEOPLE = [
  { name: "Matt Fleming", role: "AI Hub South West" },
  { name: "Christina Wilkins", role: "AI Hub South West" },
];

const THREADS = [
  {
    from: "Matt Fleming",
    subject: "Re: Quotes and follow-up",
    preview: "Happy to introduce you to Dan. Shall I copy you both in on Monday?",
    when: "12 Nov",
    unread: true,
  },
  {
    from: "Christina Wilkins",
    subject: "Workshop on the 4th",
    preview: "Two places left if you want to send somebody along.",
    when: "8 Nov",
    unread: false,
  },
];

type Attached = { file: File; type: AllowedType };

export default function MessagesPage() {
  const [to, setTo] = useState(PEOPLE[0].name);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [name, setName] = useState("Your account");
  const [attached, setAttached] = useState<Attached[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(readProfile().displayName || "Your account");
  }, []);

  const addFiles = (picked: FileList | null) => {
    if (!picked || picked.length === 0) return;
    setFileError(null);

    const accepted: Attached[] = [];
    const refused: string[] = [];

    Array.from(picked).forEach((file) => {
      const check = checkAttachment(file);
      if (check.ok) accepted.push({ file, type: check.type });
      else refused.push(`${file.name}: ${check.reason}`);
    });

    if (accepted.length) setAttached((current) => [...current, ...accepted]);
    if (refused.length) setFileError(refused.join(" "));

    // reset the input so choosing the same file again still fires a change
    if (fileInput.current) fileInput.current.value = "";
  };

  const removeFile = (index: number) => {
    setAttached((current) => current.filter((_, i) => i !== index));
    setFileError(null);
  };

  const send = () => {
    const count = attached.length;
    setStatus(
      count === 0
        ? "That is written and ready, but nothing has been sent: the message store is not built yet."
        : `That is written and ready, with ${count} file${count === 1 ? "" : "s"} attached, but nothing has been sent: the message store is not built yet.`,
    );
  };

  const field =
    "mt-1.5 w-full rounded-lg border border-plum/25 bg-card px-3 py-2 text-sm text-ink placeholder:text-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum";

  return (
    <DashboardShell activeHref="/dashboard/messages">
      <h1 className="font-display text-2xl font-normal tracking-tight text-plum [text-wrap:balance]">
        Messages
      </h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* compose */}
        <section
          aria-labelledby="compose-heading"
          className="rounded-xl border border-plum/20 bg-card p-5"
        >
          <h2 id="compose-heading" className="text-sm flex items-center gap-2 font-sans font-semibold text-ink">
            <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
New message
          </h2>

          <div className="mt-4">
            <label htmlFor="to" className="text-sm font-medium text-ink">
              To
            </label>
            <select id="to" value={to} onChange={(e) => setTo(e.target.value)} className={field}>
              {PEOPLE.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}, {p.role}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label htmlFor="subject" className="text-sm font-medium text-ink">
              Subject
            </label>
            <input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="What is this about?"
              className={field}
            />
          </div>

          <div className="mt-4">
            <label htmlFor="body" className="text-sm font-medium text-ink">
              Message
            </label>
            <textarea
              id="body"
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                "Plain English is fine.\n\nIf you are asking for help, say what the problem is and what a good outcome would look like."
              }
              className={`${field} resize-y`}
            />
          </div>

          {/* attachments */}
          <div className="mt-4">
            <input
              ref={fileInput}
              id="attachments"
              type="file"
              multiple
              accept={ACCEPT_ATTRIBUTE}
              className="sr-only"
              onChange={(e) => addFiles(e.target.files)}
            />
            <label
              htmlFor="attachments"
              className={`press inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-plum/30 px-4 py-2 text-sm font-medium text-plum transition-colors hover:bg-plum/10 ${attached.length ? "settle" : ""}`}
            >
              <span className="icon-swap h-4 w-4" aria-hidden="true">
                <Check className="h-4 w-4" data-shown={attached.length > 0} />
                <Paperclip className="h-4 w-4" data-shown={attached.length === 0} />
              </span>
              {attached.length === 0
                ? "Attach a file"
                : attached.length === 1
                  ? "One file attached"
                  : `${attached.length} files attached`}
            </label>
            <p className="mt-2 text-xs text-ink/60">{ALLOWED_SUMMARY}</p>

            {attached.length ? (
              <ul className="mt-3 flex flex-col gap-2">
                {attached.map((a, i) => (
                  <li
                    key={`${a.file.name}-${i}`}
                    className="flex items-center gap-3 rounded-lg border border-plum/20 bg-pink/30 px-3 py-2"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-ink">{a.file.name}</span>
                      <span className="block text-xs text-ink/60">
                        {a.type.label} · {formatBytes(a.file.size)}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink/70 transition-colors hover:bg-plum/10"
                    >
                      <span className="sr-only">Remove {a.file.name}</span>
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {fileError ? (
              <p role="alert" className="mt-2 text-xs font-medium text-plum">
                {fileError}
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ConfirmButton
              onClick={send}
              idle="Send message"
              done="Written"
              icon={<Send className="h-4 w-4" aria-hidden="true" />}
            />
            <span
              role="status"
              aria-live="polite"
              className="flex items-center gap-1.5 text-sm font-medium text-ink/70"
            >
              {status ? (
                <>
                  <Check className="h-4 w-4 text-teal" aria-hidden="true" />
                  {status}
                </>
              ) : null}
            </span>
          </div>
        </section>

        {/* who you have saved, and what has come back */}
        <aside className="flex flex-col gap-4">
          <section
            aria-labelledby="people-heading"
            className="rounded-xl border border-plum/20 bg-card p-5"
          >
            <h2 id="people-heading" className="text-sm flex items-center gap-2 font-sans font-semibold text-ink">
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
People you can message
            </h2>
            <ul className="mt-3 flex flex-col gap-3">
              {PEOPLE.map((p) => (
                <li key={p.name} className="flex items-center gap-3">
                  <Avatar name={p.name} size={36} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink">{p.name}</span>
                    <span className="block truncate text-xs text-ink/60">{p.role}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink/60">
              You are messaging as {name}. Change how that appears in{" "}
              <Link href="/dashboard/profile" className="font-medium text-plum underline">
                your profile
              </Link>
              .
            </p>
          </section>

          <section
            aria-labelledby="threads-heading"
            className="rounded-xl border border-plum/20 bg-card p-5"
          >
            <h2 id="threads-heading" className="text-sm flex items-center gap-2 font-sans font-semibold text-ink">
              <MessagesSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
Conversations
            </h2>
            <span className="mt-1 block text-xs font-medium text-ink/60">Example</span>
            <ul className="mt-3 flex flex-col gap-3">
              {THREADS.map((t) => (
                <li key={t.subject} className="border-t border-plum/10 pt-3 first:border-0 first:pt-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium text-ink">{t.from}</span>
                    <span className="shrink-0 text-xs text-ink/60">{t.when}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-ink/75">{t.subject}</p>
                  <p className="mt-0.5 text-xs text-ink/60">{t.preview}</p>
                  {t.unread ? (
                    <span className="mt-1.5 inline-block rounded-full bg-plum/10 px-2 py-0.5 text-xs font-semibold text-plum">
                      Not read yet
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </DashboardShell>
  );
}
