"use client";

import { useRef, useState, useTransition } from "react";
import { DATE_TYPES } from "@/lib/couple";
import { sendDate } from "./actions";

export default function DateForm({ partnerName }: { partnerName: string }) {
  const [type, setType] = useState(DATE_TYPES[0].id);
  const [msg, setMsg] = useState<{ error?: string; ok?: boolean } | null>(null);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const hint = DATE_TYPES.find((d) => d.id === type)?.hint;

  return (
    <form
      ref={formRef}
      className="screen"
      style={{ padding: 0, gap: 12 }}
      action={(fd) =>
        start(async () => {
          fd.set("dateType", type);
          const res = await sendDate(fd);
          setMsg(res);
          if (res.ok) formRef.current?.reset();
        })
      }
    >
      <div className="row">
        {DATE_TYPES.map((d) => (
          <button key={d.id} type="button" className="chip" aria-pressed={type === d.id} onClick={() => setType(d.id)}>{d.label}</button>
        ))}
      </div>
      {hint && <p className="small muted">{hint}</p>}
      <div className="field">
        <label htmlFor="note">Your note to {partnerName}</label>
        <textarea id="note" name="note" rows={3} maxLength={1000} required />
      </div>
      <div className="field">
        <label htmlFor="when">When (optional)</label>
        <input id="when" name="when" placeholder="e.g. Saturday morning" maxLength={80} />
      </div>
      {msg?.error && <p className="error">{msg.error}</p>}
      {msg?.ok && <p className="small">Sent to {partnerName}.</p>}
      <button className="btn" type="submit" disabled={pending}>{pending ? "Sending…" : "Send Date"}</button>
    </form>
  );
}
