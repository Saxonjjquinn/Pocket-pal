import { requireOnboardedUser } from "@/lib/session";
import { deleteInsight } from "../actions";
import { getCouple } from "@/lib/couple";
import ShareButton from "./share-button";

export default async function SavedPage() {
  const { supabase, user } = await requireOnboardedUser();
  const { linked, partnerName } = await getCouple(supabase, user.id);
  const { data: insights } = await supabase
    .from("insights")
    .select("id, title, body, created_at")
    .order("created_at", { ascending: false });

  return (
    <main className="screen">
      <div><span className="eyebrow">Your notebook</span><h2>Saved insights</h2></div>
      <p className="muted small">Only you can see these{linked ? `, unless you share one with ${partnerName}` : ""}.</p>
      {!insights?.length && (
        <div className="card"><p className="small">Nothing saved yet. In Talk, tap “Save insight” on any reply that helps.</p></div>
      )}
      {insights?.map((i) => (
        <div className="card" key={i.id}>
          <span className="eyebrow">{new Date(i.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
          <p className="small" style={{ whiteSpace: "pre-wrap" }}>{i.body}</p>
          <div className="row">
            {linked && <ShareButton body={i.body} partnerName={partnerName ?? "your partner"} />}
            <form action={deleteInsight.bind(null, i.id)}><button className="chip" type="submit">Remove</button></form>
          </div>
        </div>
      ))}
    </main>
  );
}
