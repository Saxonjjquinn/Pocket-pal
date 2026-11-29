import { headers } from "next/headers";
import { requireOnboardedUser } from "@/lib/session";
import { dateTypeLabel, getCouple, type SharedItem } from "@/lib/couple";
import { createInvite, respond, unlink } from "./actions";
import CopyLink from "./copy-link";
import DateForm from "./date-form";

const STATUS_LABEL: Record<SharedItem["status"], string> = {
  sent: "Waiting for a reply",
  accepted: "Said yes",
  another_time: "Asked for another time",
  seen: "Seen",
};

export default async function PartnerPage() {
  const { supabase, user } = await requireOnboardedUser();
  const { couple, linked, partnerName } = await getCouple(supabase, user.id);

  if (!couple) {
    return (
      <main className="screen">
        <div><span className="eyebrow">You and your partner</span><h2>Invite your partner</h2></div>
        <div className="card">
          <p className="small">
            Your partner gets their own private space and does their own onboarding. Neither of you can see the
            other&apos;s talks or saved notes. You only see what each of you chooses to share.
          </p>
          <form action={createInvite}><button className="btn" type="submit">Create an invite link</button></form>
        </div>
      </main>
    );
  }

  if (!linked) {
    const h = await headers();
    const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
    const link = `${origin}/join/${couple.invite_code}`;
    return (
      <main className="screen">
        <div><span className="eyebrow">You and your partner</span><h2>Invite sent?</h2></div>
        <div className="card">
          <p className="small">Send this link to your partner however you like (text, email, WhatsApp). It works once.</p>
          <CopyLink link={link} />
          <p className="small muted">This page updates once they&apos;ve joined.</p>
        </div>
        <form action={unlink}><button className="chip" type="submit">Cancel invite</button></form>
      </main>
    );
  }

  const { data: items } = await supabase
    .from("shared_items")
    .select("id, from_user, kind, date_type, body, proposed_when, status, created_at")
    .eq("couple_id", couple.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <main className="screen">
      <div><span className="eyebrow">You and {partnerName}</span><h2>Partner</h2></div>
      <div className="card warm">
        <span className="eyebrow">Send a Date</span>
        <h3>Pick something to do together</h3>
        <DateForm partnerName={partnerName ?? "your partner"} />
      </div>

      <h3>Shared between you</h3>
      {!items?.length && <p className="small muted">Nothing shared yet. Send a Date, or share a saved insight from your notebook.</p>}
      {(items as SharedItem[] | null)?.map((it) => {
        const mine = it.from_user === user.id;
        const who = mine ? "You" : partnerName;
        return (
          <div key={it.id} className={`card${it.kind === "date" ? " warm" : ""}`}>
            <span className="eyebrow">
              {who} · {it.kind === "date" ? dateTypeLabel(it.date_type) : "Shared insight"} ·{" "}
              {new Date(it.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
            </span>
            <p className="small" style={{ whiteSpace: "pre-wrap" }}>{it.body}</p>
            {it.proposed_when && <p className="small muted">When: {it.proposed_when}</p>}
            {mine ? (
              <p className="small muted">{STATUS_LABEL[it.status]}</p>
            ) : it.status === "sent" ? (
              <div className="row">
                {it.kind === "date" ? (
                  <>
                    <form action={respond.bind(null, it.id, "accepted")}><button className="btn" type="submit">Say yes</button></form>
                    <form action={respond.bind(null, it.id, "another_time")}><button className="btn ghost" type="submit">Another time</button></form>
                  </>
                ) : (
                  <form action={respond.bind(null, it.id, "seen")}><button className="chip" type="submit">Thanks, I read this</button></form>
                )}
              </div>
            ) : (
              <p className="small muted">You replied: {STATUS_LABEL[it.status].toLowerCase()}</p>
            )}
          </div>
        );
      })}

      <form action={unlink}><button className="chip" type="submit">Unlink from {partnerName}</button></form>
    </main>
  );
}
