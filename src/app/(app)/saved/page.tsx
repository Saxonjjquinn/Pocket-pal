import { requireOnboardedUser } from "@/lib/session";
import { deleteInsight } from "../actions";

export default async function SavedPage() {
  const { supabase } = await requireOnboardedUser();
  const { data: insights } = await supabase
    .from("insights")
    .select("id, title, body, created_at")
    .order("created_at", { ascending: false });

  return (
    <main className="screen">
      <div><span className="eyebrow">Your notebook</span><h2>Saved insights</h2></div>
      <p className="muted small">Only you can see these.</p>
      {!insights?.length && (
        <div className="card"><p className="small">Nothing saved yet. In Talk, tap “Save insight” on any reply that helps.</p></div>
      )}
      {insights?.map((i) => (
        <div className="card" key={i.id}>
          <span className="eyebrow">{new Date(i.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
          <p className="small" style={{ whiteSpace: "pre-wrap" }}>{i.body}</p>
          <form action={deleteInsight.bind(null, i.id)}><button className="chip" type="submit">Remove</button></form>
        </div>
      ))}
    </main>
  );
}
