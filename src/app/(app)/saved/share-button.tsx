"use client";

import { useState } from "react";
import { shareInsight } from "../partner/actions";

export default function ShareButton({ body, partnerName }: { body: string; partnerName: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  return (
    <button
      type="button"
      className="chip"
      aria-pressed={state === "done"}
      disabled={state === "sending" || state === "done"}
      onClick={async () => {
        setState("sending");
        const res = await shareInsight(body);
        setState(res.ok ? "done" : "error");
      }}
    >
      {state === "done" ? `Shared with ${partnerName}` : state === "error" ? "Couldn't share. Try again" : `Share with ${partnerName}`}
    </button>
  );
}
