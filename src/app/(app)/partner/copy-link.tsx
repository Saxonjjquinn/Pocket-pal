"use client";

import { useState } from "react";

export default function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="field">
      <input readOnly value={link} aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} />
      <button
        type="button"
        className="btn"
        onClick={async () => {
          try {
            if (navigator.share) await navigator.share({ title: "Join me on Pocket Pal", url: link });
            else {
              await navigator.clipboard.writeText(link);
              setCopied(true);
            }
          } catch {
            /* the person closed the share sheet */
          }
        }}
      >
        {copied ? "Copied" : "Share link"}
      </button>
    </div>
  );
}
