import Link from "next/link";
import { requireOnboardedUser } from "@/lib/session";

const REFRAMES = [
  "Lateness, lost keys and forgotten plans are usually about how an ADHD brain handles time. Name the symptom out loud, then fix it together.",
  "If you've become the household reminder, that's a sign you need a shared system, not more effort from you.",
  "Hard talks go better when you're both calm and fed. Pick the moment on purpose.",
  "Your stress is real too. Looking after yourself isn't selfish, it's part of looking after the relationship.",
  "Hyperfocus can make attention feel all or nothing. Distraction is not the same as not caring.",
];

export default async function HomePage() {
  const { supabase, profile } = await requireOnboardedUser();
  const { data: recent } = await supabase
    .from("insights")
    .select("id, title, created_at")
    .order("created_at", { ascending: false })
    .limit(2);
  const reframe = REFRAMES[new Date().getDate() % REFRAMES.length];

  return (
    <main className="screen">
      <div>
        <p className="muted small">Hi {profile?.display_name || "there"}</p>
        <h1>How are you right now?</h1>
      </div>
      <div className="card">
        <span className="eyebrow">Talk it through</span>
        <h3>Something happened? Vent first, then we&apos;ll look at it together.</h3>
        <div className="row"><Link className="btn" href="/talk">Start talking</Link></div>
      </div>
      <div className="card">
        <span className="eyebrow">Today&apos;s reframe</span>
        <p>{reframe}</p>
      </div>
      {recent && recent.length > 0 && (
        <div className="card">
          <span className="eyebrow">Recently saved</span>
          {recent.map((r) => <p key={r.id} className="small">{r.title}</p>)}
          <Link href="/saved" className="small">See all saved insights</Link>
        </div>
      )}
      <p className="small muted">
        <Link href="/onboarding">Update your answers</Link>
      </p>
      <p className="footnote">Pocket Pal is a support tool, not therapy or a crisis service. If you or someone else is in danger, contact your local emergency number.</p>
    </main>
  );
}
