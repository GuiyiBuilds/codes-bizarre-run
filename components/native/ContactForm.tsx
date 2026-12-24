"use client";

import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export function ContactForm({ ui }: { ui: UiStrings }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setStatus(ui.contactSending);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") || ""),
          message: String(data.get("message") || ""),
          path: "/contact/",
        }),
      });
      setStatus(res.ok ? ui.contactStored : ui.contactFailed);
      if (res.ok) form.reset();
    } catch {
      setStatus(ui.contactFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form id="contact-form" data-shipsite-contact onSubmit={onSubmit}>
      <label>
        {ui.contactEmail}
        <input type="email" name="email" required autoComplete="email" />
      </label>
      <label>
        {ui.contactMessage}
        <textarea name="message" required rows={6} />
      </label>
      <button type="submit" className="btn" aria-busy={busy} disabled={busy}>
        {busy ? ui.contactSending : ui.contactSend}
      </button>
      <p data-shipsite-status role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
