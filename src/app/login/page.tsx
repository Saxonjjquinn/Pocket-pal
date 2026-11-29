"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

function nextQuery() {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(next) ? `?next=${encodeURIComponent(next)}` : "";
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("sending");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback${nextQuery()}` },
    });
    if (error) {
      setError(error.message);
      setStatus("idle");
    } else {
      setStatus("sent");
    }
  }

  return (
    <div className="shell">
      <div className="top"><span className="brand"><i aria-hidden="true" />Pocket Pal</span></div>
      <main className="screen">
        <h1>Sign in</h1>
        {status === "sent" ? (
          <div className="card">
            <h3>Check your email</h3>
            <p className="small">We sent a sign-in link to {email}. Open it on this device.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="screen" style={{ padding: 0 }}>
            <p className="muted">We&apos;ll email you a link. No password needed.</p>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {error && <p className="error">{error}</p>}
            <button className="btn" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Email me a link"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
